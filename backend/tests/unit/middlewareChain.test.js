const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { Role } = require('../../constants/enums');
const { UnauthorizedError, ForbiddenError } = require('../../errors/AppError');
const VerifyJwtMiddleware = require('../../middlewares/verifyJwt');
const AuthorizeRoleMiddleware = require('../../middlewares/authorizeRole');
const { parsePagination, buildPaginationMeta } = require('../../utils/validators');

const TEST_SECRET = 'unit_test_secret';

function invokeChain(chain, req) {
  return new Promise((resolve) => {
    const handler = chain.asExpressMiddleware();
    handler(req, {}, (err) => resolve(err || null));
  });
}

test('VerifyJwtMiddleware rejects missing Bearer token with 401 UnauthorizedError', async () => {
  const chain = new VerifyJwtMiddleware(() => TEST_SECRET);
  const err = await invokeChain(chain, { headers: {} });
  assert.ok(err instanceof UnauthorizedError);
  assert.equal(err.statusCode, 401);
});

test('VerifyJwtMiddleware rejects invalid JWT with 401 UnauthorizedError', async () => {
  const chain = new VerifyJwtMiddleware(() => TEST_SECRET);
  const err = await invokeChain(chain, { headers: { authorization: 'Bearer bad.token.value' } });
  assert.ok(err instanceof UnauthorizedError);
  assert.equal(err.statusCode, 401);
});

test('Chain of Responsibility blocks CLERK on ADMIN-only route with 403 ForbiddenError', async () => {
  const token = jwt.sign({ id: 2, username: 'clerk', role: Role.CLERK }, TEST_SECRET);
  const chain = new VerifyJwtMiddleware(() => TEST_SECRET);
  chain.setNext(new AuthorizeRoleMiddleware([Role.ADMIN]));

  const req = { headers: { authorization: `Bearer ${token}` } };
  const err = await invokeChain(chain, req);
  assert.ok(err instanceof ForbiddenError);
  assert.equal(err.statusCode, 403);
  assert.equal(req.user.role, Role.CLERK);
});

test('Chain of Responsibility allows ADMIN through VerifyJwt + AuthorizeRole', async () => {
  const token = jwt.sign({ id: 1, username: 'admin', role: Role.ADMIN }, TEST_SECRET);
  const chain = new VerifyJwtMiddleware(() => TEST_SECRET);
  chain.setNext(new AuthorizeRoleMiddleware([Role.ADMIN]));

  const req = { headers: { authorization: `Bearer ${token}` } };
  const err = await invokeChain(chain, req);
  assert.equal(err, null);
  assert.equal(req.user.username, 'admin');
});

test('Pagination helpers clamp invalid inputs and cap limit at 100', () => {
  assert.deepEqual(parsePagination('-3', '500'), { page: 1, limit: 100, offset: 0 });
  assert.deepEqual(parsePagination('2', '10'), { page: 2, limit: 10, offset: 10 });
  assert.deepEqual(buildPaginationMeta(0, 1, 20), { total: 0, page: 1, limit: 20, totalPages: 1 });
  assert.deepEqual(buildPaginationMeta(45, 2, 20), { total: 45, page: 2, limit: 20, totalPages: 3 });
});
