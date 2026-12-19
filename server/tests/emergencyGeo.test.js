import assert from "node:assert/strict";
import test from "node:test";
import {
	parseEmergencyCoordinates,
	parseRadius,
	isWithinBoundingBox,
	getDistanceMeters,
	validateEmergencyCoordinates,
} from "../utils/emergencyGeo.js";

test("parses numeric coordinate strings and rejects missing or out-of-range values", () => {
	assert.deepEqual(parseEmergencyCoordinates({ lng: "72.8777", lat: "19.076" }), {
		lng: 72.8777,
		lat: 19.076,
	});

	for (const source of [
		{ lng: "", lat: 19 },
		{ lng: 181, lat: 19 },
		{ lng: 72, lat: -91 },
		{ lng: true, lat: 19 },
	]) {
		assert.throws(() => parseEmergencyCoordinates(source));
	}
});

test("accepts only positive finite search radii", () => {
	assert.equal(parseRadius("5000"), 5000);
	assert.throws(() => parseRadius(0));
	assert.throws(() => parseRadius("Infinity"));
});

test("fallback bounding boxes handle radius limits and the antimeridian", () => {
	const center = { lng: 179.99, lat: 0 };
	const nearbyPoint = { type: "Point", coordinates: [-179.99, 0] };
	const farPoint = { type: "Point", coordinates: [-179, 0] };

	assert.equal(isWithinBoundingBox(nearbyPoint, center, 5000), true);
	assert.equal(isWithinBoundingBox(farPoint, center, 5000), false);
	assert.equal(isWithinBoundingBox({ type: "Point", coordinates: [181, 0] }, center), false);
	assert.ok(getDistanceMeters(nearbyPoint, center) < 5000);
});

test("emergency coordinate middleware rejects malformed payloads before route handlers", () => {
	let nextCalled = false;
	let responseStatus;
	let responseBody;
	const response = {
		status(status) {
			responseStatus = status;
			return this;
		},
		json(body) {
			responseBody = body;
			return this;
		},
	};

	validateEmergencyCoordinates("body")(
		{ body: { lng: 72, lat: 100 } },
		response,
		() => {
			nextCalled = true;
		}
	);

	assert.equal(nextCalled, false);
	assert.equal(responseStatus, 400);
	assert.match(responseBody.error, /Latitude/);
});
