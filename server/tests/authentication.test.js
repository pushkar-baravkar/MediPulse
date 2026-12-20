import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import jwt from "jsonwebtoken";
import authentication from "../middleware/authentication.js";
import {
	authorizeOwnerOrRoles,
	authorizeRoles,
	verifyAdmin,
} from "../middleware/authorization.js";

const TEST_SECRET = "authentication-middleware-test-secret";
const originalJwtSecret = process.env.JWT_SECRET;

before(() => {
	process.env.JWT_SECRET = TEST_SECRET;
});

after(() => {
	if (originalJwtSecret === undefined) {
		delete process.env.JWT_SECRET;
	} else {
		process.env.JWT_SECRET = originalJwtSecret;
	}
});

const createResponse = () => ({
	statusCode: null,
	body: null,
	status(statusCode) {
		this.statusCode = statusCode;
		return this;
	},
	json(body) {
		this.body = body;
		return this;
	},
});

const runMiddleware = (middleware, req) => {
	const res = createResponse();
	let nextCalls = 0;
	middleware(req, res, () => {
		nextCalls += 1;
	});
	return { res, nextCalls };
};

const createToken = (payload, options) => jwt.sign(payload, TEST_SECRET, options);

test("authentication rejects requests without an authorization token", () => {
	const { res, nextCalls } = runMiddleware(authentication, { headers: {} });

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Authorization token is required" });
	assert.equal(nextCalls, 0);
});

test("authentication rejects a non-Bearer authorization scheme", () => {
	const { res, nextCalls } = runMiddleware(authentication, {
		headers: { authorization: "Basic credentials" },
	});

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Authorization token is required" });
	assert.equal(nextCalls, 0);
});

test("authentication rejects a malformed Bearer JWT", () => {
	const { res, nextCalls } = runMiddleware(authentication, {
		headers: { authorization: "Bearer not-a-valid-jwt" },
	});

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Invalid token" });
	assert.equal(nextCalls, 0);
});

test("authentication rejects a JWT signed with another secret", () => {
	const token = jwt.sign({ id: "user-1", role: "patient" }, "different-test-secret");
	const { res, nextCalls } = runMiddleware(authentication, {
		headers: { authorization: `Bearer ${token}` },
	});

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Invalid token" });
	assert.equal(nextCalls, 0);
});

test("authentication rejects an expired JWT", () => {
	const token = createToken({ id: "user-1", role: "patient" }, { expiresIn: -1 });
	const { res, nextCalls } = runMiddleware(authentication, {
		headers: { authorization: `Bearer ${token}` },
	});

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Token has expired" });
	assert.equal(nextCalls, 0);
});

test("authentication attaches a verified JWT payload to the request", () => {
	const payload = { id: "user-1", role: "doctor" };
	const token = createToken(payload);
	const req = { headers: { authorization: `Bearer ${token}` } };
	const { res, nextCalls } = runMiddleware(authentication, req);

	assert.equal(res.statusCode, null);
	assert.equal(req.user.id, payload.id);
	assert.equal(req.user.role, payload.role);
	assert.equal(typeof req.user.iat, "number");
	assert.equal(req.userId, payload.id);
	assert.equal(req.userRole, payload.role);
	assert.equal(nextCalls, 1);
});

test("authentication reports missing server JWT configuration", () => {
	const configuredSecret = process.env.JWT_SECRET;
	delete process.env.JWT_SECRET;

	try {
		const { res, nextCalls } = runMiddleware(authentication, {
			headers: { authorization: "Bearer token" },
		});

		assert.equal(res.statusCode, 500);
		assert.deepEqual(res.body, { message: "Server configuration error" });
		assert.equal(nextCalls, 0);
	} finally {
		process.env.JWT_SECRET = configuredSecret;
	}
});

test("authorizeRoles rejects a request without an authenticated user", () => {
	const { res, nextCalls } = runMiddleware(authorizeRoles("admin"), { user: null });

	assert.equal(res.statusCode, 401);
	assert.deepEqual(res.body, { message: "Unauthenticated request" });
	assert.equal(nextCalls, 0);
});

test("authorizeRoles rejects a role that is not permitted", () => {
	const { res, nextCalls } = runMiddleware(authorizeRoles("admin", "hospital"), {
		user: { role: "patient" },
	});

	assert.equal(res.statusCode, 403);
	assert.deepEqual(res.body, { message: "Access forbidden" });
	assert.equal(nextCalls, 0);
});

test("authorizeRoles permits any configured role", () => {
	const { res, nextCalls } = runMiddleware(authorizeRoles("admin", "hospital"), {
		user: { role: "hospital" },
	});

	assert.equal(res.statusCode, null);
	assert.equal(nextCalls, 1);
});

test("verifyAdmin permits admins and rejects other roles", () => {
	const allowed = runMiddleware(verifyAdmin, { user: { role: "admin" } });
	const rejected = runMiddleware(verifyAdmin, { user: { role: "doctor" } });

	assert.equal(allowed.nextCalls, 1);
	assert.equal(allowed.res.statusCode, null);
	assert.equal(rejected.nextCalls, 0);
	assert.equal(rejected.res.statusCode, 403);
});

test("authorizeOwnerOrRoles permits the resource owner", () => {
	const { res, nextCalls } = runMiddleware(authorizeOwnerOrRoles(), {
		user: { id: "user-1", role: "patient" },
		params: { id: "user-1" },
	});

	assert.equal(res.statusCode, null);
	assert.equal(nextCalls, 1);
});

test("authorizeOwnerOrRoles permits configured roles and rejects other users", () => {
	const roleAllowed = runMiddleware(authorizeOwnerOrRoles("id", "admin"), {
		user: { id: "admin-1", role: "admin" },
		params: { id: "user-1" },
	});
	const denied = runMiddleware(authorizeOwnerOrRoles("id", "admin"), {
		user: { id: "user-2", role: "patient" },
		params: { id: "user-1" },
	});

	assert.equal(roleAllowed.nextCalls, 1);
	assert.equal(roleAllowed.res.statusCode, null);
	assert.equal(denied.nextCalls, 0);
	assert.equal(denied.res.statusCode, 403);
	assert.deepEqual(denied.res.body, { message: "Access forbidden" });
});
