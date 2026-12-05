import cors from 'cors';
import dotenv from 'dotenv';
import express, {
  type ErrorRequestHandler,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: process.env.BACKEND_ENV_FILE || 'backend/.env' });

type RecordKind = 'transactions' | 'categories' | 'budgets' | 'goals' | 'profile';
type RecordData = Record<string, unknown>;
type StoredRecord = { id: string; data: RecordData };
type AuthenticatedUser = { id: string; email: string };

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const app = express();

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.use(express.json({ limit: '32kb' }));

const asyncRoute = (
  handler: (req: Request, res: Response) => Promise<void>
): RequestHandler => (req, res, next) => {
  void handler(req, res).catch(next);
};

const authenticate: RequestHandler = (req, res, next) => {
  void (async () => {
    const authorization = req.header('authorization') || '';
    const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) {
      res.status(401).json({ error: 'Sign in is required.' });
      return;
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error) {
      const status = error.status === 401 || error.status === 403 ? 401 : 503;
      res.status(status).json({
        error: status === 401 ? 'Your session is invalid. Please sign in again.' : 'Authentication is temporarily unavailable.',
      });
      return;
    }
    if (!data.user) {
      res.status(401).json({ error: 'Your session is invalid. Please sign in again.' });
      return;
    }

    res.locals.user = {
      id: data.user.id,
      email: data.user.email || '',
    } satisfies AuthenticatedUser;
    next();
  })().catch(next);
};

function currentUser(res: Response): AuthenticatedUser {
  return res.locals.user as AuthenticatedUser;
}

function isRecord(value: unknown): value is RecordData {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validKind(value: string): value is RecordKind {
  return ['transactions', 'categories', 'budgets', 'goals', 'profile'].includes(value);
}

function getParam(value: string | string[] | undefined): string {
  if (typeof value !== 'string') throw new HttpError(400, 'Invalid route parameter.');
  return value;
}

function validMonth(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  return year >= 1900 && year <= 9999;
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 100000000000;
}

function requireText(
  value: unknown,
  field: string,
  maxLength: number
): string {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw new HttpError(400, `Enter a valid ${field}.`);
  }
  return value.trim();
}

function cleanRecord(kind: RecordKind, value: unknown): RecordData {
  if (!isRecord(value)) throw new HttpError(400, 'Invalid request body.');

  if (kind === 'transactions') {
    if (
      !['expense', 'income'].includes(String(value.kind)) ||
      !validAmount(value.amount) ||
      typeof value.category !== 'string' ||
      !value.category.trim() ||
      !validDate(value.date) ||
      (value.description !== undefined &&
        (typeof value.description !== 'string' || value.description.length > 120))
    ) {
      throw new HttpError(400, 'Enter a valid type, positive amount, category and date.');
    }
    return {
      kind: value.kind,
      amount: value.amount,
      category: value.category.trim().slice(0, 60),
      date: value.date,
      title: requireText(value.title, 'title', 80),
      description: typeof value.description === 'string'
        ? value.description.trim()
        : '',
    };
  }

  if (kind === 'categories') {
    if (!['expense', 'income'].includes(String(value.type))) {
      throw new HttpError(400, 'Enter a valid category name and type.');
    }
    return {
      name: requireText(value.name, 'category name', 40),
      type: value.type,
      color: typeof value.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.color)
        ? value.color
        : '#8b5cf6',
      icon: typeof value.icon === 'string' ? value.icon.slice(0, 8) : '✨',
    };
  }

  if (kind === 'budgets') {
    if (
      !validMonth(value.month) ||
      !validAmount(value.amount) ||
      (value.alertedThresholds !== undefined &&
        (!Array.isArray(value.alertedThresholds) ||
          value.alertedThresholds.some((threshold: unknown) => ![75, 90, 100].includes(threshold as number))))
    ) {
      throw new HttpError(400, 'Enter a valid month, positive budget amount and alert state.');
    }
    return {
      month: value.month,
      amount: value.amount,
      alertedThresholds: [...new Set((value.alertedThresholds || []).map(Number))].sort((a, b) => a - b),
    };
  }

  if (kind === 'goals') {
    if (
      !validAmount(value.target) ||
      typeof value.saved !== 'number' ||
      !Number.isFinite(value.saved) ||
      value.saved < 0 ||
      value.saved > 100000000000
    ) {
      throw new HttpError(400, 'Enter a valid goal name, target and saved amount.');
    }
    const deadline = value.deadline === '' || value.deadline === undefined
      ? ''
      : validDate(value.deadline)
        ? value.deadline
        : null;
    if (deadline === null) throw new HttpError(400, 'Enter a valid goal deadline.');
    return {
      name: requireText(value.name, 'goal name', 80),
      target: value.target,
      saved: value.saved,
      deadline,
    };
  }

  if (!['PKR', 'USD', 'GBP', 'EUR', 'AED'].includes(String(value.currency))) {
    throw new HttpError(400, 'Enter a valid profile name and currency.');
  }
  return {
    name: requireText(value.name, 'profile name', 80),
    institution: typeof value.institution === 'string' ? value.institution.slice(0, 120) : '',
    currency: value.currency,
  };
}

async function listRecords(userId: string, kind: RecordKind): Promise<StoredRecord[]> {
  const { data, error } = await supabase
    .from('expense_records')
    .select('id,data')
    .eq('user_id', userId)
    .eq('kind', kind)
    .order('created_at', { ascending: true })
    .limit(501);
  if (error) throw error;
  return (data || []) as StoredRecord[];
}

async function findRecord(
  userId: string,
  kind: RecordKind,
  id: string
): Promise<StoredRecord | null> {
  const { data, error } = await supabase
    .from('expense_records')
    .select('id,data')
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as StoredRecord | null;
}

function responseRecord(record: StoredRecord) {
  return { id: record.id, ...record.data };
}

const builtInCategories = [
  ...['Food', 'Transportation', 'Education', 'Shopping', 'Entertainment', 'Healthcare', 'Accommodation', 'Utilities', 'Other']
    .map(name => ({ name, type: 'expense' })),
  ...['Allowance / Salary', 'Freelance'].map(name => ({ name, type: 'income' })),
];

async function validateTransactionCategory(
  userId: string,
  data: RecordData
): Promise<void> {
  const categories = await listRecords(userId, 'categories');
  if (categories.length > 500) {
    throw new HttpError(409, 'Category list is incomplete. Please contact support before adding transactions.');
  }
  const custom = categories.map(record => record.data);
  if (![...builtInCategories, ...custom].some(category =>
    category.name === data.category && category.type === data.kind
  )) {
    throw new HttpError(400, 'Choose a category configured for this transaction type.');
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/bootstrap', authenticate, asyncRoute(async (_req, res) => {
  const user = currentUser(res);
  const kinds: RecordKind[] = ['transactions', 'categories', 'budgets', 'goals', 'profile'];
  const records = await Promise.all(kinds.map(kind => listRecords(user.id, kind)));
  const byKind = Object.fromEntries(kinds.map((kind, index) => [kind, records[index]])) as Record<RecordKind, StoredRecord[]>;
  const storedProfile = byKind.profile.find(record => record.id === 'profile');
  const incomplete = kinds
    .filter(kind => kind !== 'profile' && byKind[kind].length > 500);
  const limited = (kind: RecordKind) => byKind[kind].slice(0, 500).map(responseRecord);
  const profile = storedProfile
    ? { ...responseRecord(storedProfile), email: user.email }
    : null;

  res.json({
    incomplete,
    transactions: limited('transactions'),
    categories: limited('categories'),
    budgets: limited('budgets'),
    goals: limited('goals'),
    profile,
  });
}));

app.post('/api/budgets/:id/alerts', authenticate, asyncRoute(async (req, res) => {
  const user = currentUser(res);
  const requestedId = getParam(req.params.id);
  const body = isRecord(req.body) ? req.body : {};
  const requestedMonth = body.month;
  if (requestedMonth !== undefined && !validMonth(requestedMonth)) {
    throw new HttpError(400, 'Invalid budget month.');
  }

  const [budgets, transactions] = await Promise.all([
    listRecords(user.id, 'budgets'),
    listRecords(user.id, 'transactions'),
  ]);
  if (budgets.length > 500) {
    throw new HttpError(409, 'Budget history is incomplete. Alert evaluation is blocked until the complete budget list is available.');
  }
  const budget = budgets.find(record => requestedMonth
    ? record.data.month === requestedMonth
    : record.id === requestedId);
  if (!budget) {
    res.json({ newlyAlerted: [], skipped: 'budget_not_found' });
    return;
  }
  if (!validMonth(budget.data.month) || !validAmount(budget.data.amount)) {
    throw new HttpError(409, 'The saved budget is invalid. Please edit it before evaluating alerts.');
  }
  if (transactions.length > 500) {
    throw new HttpError(409, 'This account has more than 500 transactions. Alert calculation requires the full transaction history; contact support for a complete review.');
  }

  const spent = transactions.reduce((sum, record) => {
    const data = record.data;
    return data.kind === 'expense' &&
      typeof data.date === 'string' &&
      data.date.startsWith(budget.data.month as string) &&
      typeof data.amount === 'number'
      ? sum + data.amount
      : sum;
  }, 0);
  const reached = [75, 90, 100].filter(value =>
    spent / (budget.data.amount as number) * 100 >= value
  );
  const { data, error } = await supabase.rpc('mark_budget_alerts', {
    p_user_id: user.id,
    p_record_id: budget.id,
    p_reached: reached,
  });
  if (error) throw error;
  res.json({ newlyAlerted: Array.isArray(data) ? data : [] });
}));

app.get('/api/records/:kind', authenticate, asyncRoute(async (req, res) => {
  const kindParam = getParam(req.params.kind);
  if (!validKind(kindParam)) throw new HttpError(404, 'Unknown record type.');
  const records = await listRecords(currentUser(res).id, kindParam);
  res.json({ items: records.slice(0, 500).map(responseRecord) });
}));

app.post('/api/records/:kind', authenticate, asyncRoute(async (req, res) => {
  const kindParam = getParam(req.params.kind);
  if (!validKind(kindParam)) throw new HttpError(404, 'Unknown record type.');
  const user = currentUser(res);
  const kind = kindParam;
  const data = cleanRecord(kind, req.body);
  if (kind === 'profile') data.email = user.email;

  if (kind === 'transactions') await validateTransactionCategory(user.id, data);
  if (kind === 'categories') {
    const existing = await listRecords(user.id, kind);
    if (existing.length > 500) {
      throw new HttpError(409, 'Category list is incomplete; duplicate checking cannot be safely completed.');
    }
    if (existing.some(record =>
      record.data.type === data.type &&
      String(record.data.name).toLowerCase() === String(data.name).toLowerCase()
    )) {
      throw new HttpError(409, 'A category with this name already exists.');
    }
  }
  if (kind === 'budgets') {
    const existing = await listRecords(user.id, kind);
    if (existing.length > 500) {
      throw new HttpError(409, 'Budget list is incomplete; monthly uniqueness cannot be safely checked.');
    }
    if (existing.some(record => record.data.month === data.month)) {
      throw new HttpError(409, 'A budget already exists for this month. Edit the existing budget instead.');
    }
  }

  const requestedId = isRecord(req.body) ? req.body.id : undefined;
  const id = kind === 'profile'
    ? 'profile'
    : typeof requestedId === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(requestedId)
      ? requestedId
      : crypto.randomUUID();

  if (kind === 'profile' && await findRecord(user.id, kind, id)) {
    throw new HttpError(409, 'Profile already exists; update it instead.');
  }
  const { error } = await supabase.from('expense_records').insert({
    user_id: user.id,
    kind,
    id,
    data,
  });
  if (error) throw error;
  res.status(201).json({ id, ...data });
}));

app.put('/api/records/:kind/:id', authenticate, asyncRoute(async (req, res) => {
  const kindParam = getParam(req.params.kind);
  if (!validKind(kindParam)) throw new HttpError(404, 'Unknown record type.');
  const user = currentUser(res);
  const kind = kindParam;
  const id = getParam(req.params.id);
  if (kind === 'profile' && id !== 'profile') {
    throw new HttpError(400, 'Invalid profile id.');
  }

  const data = cleanRecord(kind, req.body);
  if (kind === 'profile') data.email = user.email;
  if (kind === 'transactions') await validateTransactionCategory(user.id, data);

  if (kind === 'budgets') {
    const existing = await listRecords(user.id, kind);
    if (existing.some(record => record.id !== id && record.data.month === data.month)) {
      throw new HttpError(409, 'A budget already exists for this month.');
    }
    const stored = await findRecord(user.id, kind, id);
    if (!stored) throw new HttpError(404, 'Budget not found.');
    data.alertedThresholds = Array.isArray(stored.data.alertedThresholds)
      ? stored.data.alertedThresholds
      : [];
  }

  if (kind === 'categories') {
    if (id.startsWith('cat-')) throw new HttpError(403, 'Default categories cannot be edited.');
    const current = await findRecord(user.id, kind, id);
    if (!current) throw new HttpError(404, 'Category not found.');
    const [categories, transactions] = await Promise.all([
      listRecords(user.id, 'categories'),
      listRecords(user.id, 'transactions'),
    ]);
    if (categories.length > 500 || transactions.length > 500) {
      throw new HttpError(409, 'Category or transaction history is incomplete; this edit is blocked to protect existing records.');
    }
    if (categories.some(record =>
      record.id !== id &&
      record.data.type === data.type &&
      String(record.data.name).toLowerCase() === String(data.name).toLowerCase()
    )) {
      throw new HttpError(409, 'A category with this name already exists.');
    }
    const inUse = transactions.some(record => record.data.category === current.data.name);
    if (inUse && (data.name !== current.data.name || data.type !== current.data.type)) {
      throw new HttpError(409, 'This category is used by transactions. Its name and type cannot be changed.');
    }
  }

  const { data: updated, error } = await supabase
    .from('expense_records')
    .update({ data, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .eq('kind', kind)
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!updated) throw new HttpError(404, 'Record not found or could not be updated.');
  res.json({ id, ...data });
}));

app.delete('/api/records/:kind/:id', authenticate, asyncRoute(async (req, res) => {
  const kindParam = getParam(req.params.kind);
  if (!validKind(kindParam)) throw new HttpError(404, 'Unknown record type.');
  const user = currentUser(res);
  const kind = kindParam;
  const id = getParam(req.params.id);
  if (kind === 'profile') throw new HttpError(400, 'Profile cannot be deleted.');

  if (kind === 'categories') {
    if (id.startsWith('cat-')) throw new HttpError(403, 'Default categories cannot be deleted.');
    const category = await findRecord(user.id, kind, id);
    if (!category) throw new HttpError(404, 'Category not found.');
    const transactions = await listRecords(user.id, 'transactions');
    if (transactions.length > 500) {
      throw new HttpError(409, 'Transaction history is incomplete; category deletion is blocked to protect existing records.');
    }
    if (transactions.some(record => record.data.category === category.data.name)) {
      throw new HttpError(409, 'This category is used by existing transactions. Move those transactions before deleting it.');
    }
  }

  const { data, error } = await supabase
    .from('expense_records')
    .delete()
    .eq('user_id', user.id)
    .eq('kind', kind)
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Record not found.');
  res.json({ deleted: true });
}));

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (isRecord(error) && error.code === '23505') {
    res.status(409).json({ error: 'A record with these values already exists.' });
    return;
  }
  console.error('API request failed:', error);
  res.status(500).json({ error: 'The request could not be completed. Please retry.' });
};
app.use(errorHandler);

const port = Number(process.env.PORT) || 3001;
app.listen(port, '0.0.0.0', () => {
  console.log(`ExpenseBuddy API listening on port ${port}`);
});
