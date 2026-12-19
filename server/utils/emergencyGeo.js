const parseCoordinate = (value, label, min, max) => {
	if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "") {
		throw new Error(`${label} must be a finite number between ${min} and ${max}`);
	}

	const parsed = Number(value);
	if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
		throw new Error(`${label} must be a finite number between ${min} and ${max}`);
	}

	return parsed;
};

const parseEmergencyCoordinates = (source = {}) => ({
	lng: parseCoordinate(source.lng, "Longitude", -180, 180),
	lat: parseCoordinate(source.lat, "Latitude", -90, 90),
});

const parseRadius = (value) => {
	if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "") {
		throw new Error("Radius must be a positive finite number");
	}

	const radius = Number(value);
	if (!Number.isFinite(radius) || radius <= 0) {
		throw new Error("Radius must be a positive finite number");
	}

	return radius;
};

const isValidPoint = (point) => {
	if (point?.type !== "Point" || !Array.isArray(point.coordinates) || point.coordinates.length !== 2) {
		return false;
	}

	const [lng, lat] = point.coordinates;
	return Number.isFinite(lng) && Number.isFinite(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
};

const isWithinBoundingBox = (point, center, radiusMeters) => {
	if (!isValidPoint(point)) {
		return false;
	}

	const [lng, lat] = point.coordinates;
	if (radiusMeters === undefined) {
		return true;
	}

	const angularRadius = radiusMeters / 6371000;
	if (angularRadius >= Math.PI / 2) {
		return true;
	}

	const centerLatitude = (center.lat * Math.PI) / 180;
	const latitudeDelta = (angularRadius * 180) / Math.PI;
	const reachesPole = Math.abs(centerLatitude) + angularRadius >= Math.PI / 2;
	const longitudeRatio = Math.sin(angularRadius) / Math.cos(centerLatitude);
	const longitudeDelta = reachesPole || Math.abs(longitudeRatio) >= 1
		? 180
		: (Math.asin(Math.abs(longitudeRatio)) * 180) / Math.PI;
	const longitudeDistance = Math.abs((((lng - center.lng) + 540) % 360) - 180);

	return Math.abs(lat - center.lat) <= latitudeDelta && longitudeDistance <= longitudeDelta;
};

const getDistanceMeters = (point, center) => {
	const [lng, lat] = point.coordinates;
	const toRadians = (degrees) => (degrees * Math.PI) / 180;
	const latitudeDelta = toRadians(lat - center.lat);
	const longitudeDelta = toRadians(lng - center.lng);
	const haversine = Math.min(
		1,
		Math.max(
			0,
			Math.sin(latitudeDelta / 2) ** 2 +
				Math.cos(toRadians(center.lat)) * Math.cos(toRadians(lat)) * Math.sin(longitudeDelta / 2) ** 2
		)
	);

	return 6371000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

const validateEmergencyCoordinates = (sourceName) => (req, res, next) => {
	try {
		const source = req[sourceName] || {};
		parseEmergencyCoordinates(source);
		if (source.radius !== undefined) {
			parseRadius(source.radius);
		}
		return next();
	} catch (error) {
		return res.status(400).json({ error: error.message });
	}
};

export {
	parseEmergencyCoordinates,
	parseRadius,
	isValidPoint,
	isWithinBoundingBox,
	getDistanceMeters,
	validateEmergencyCoordinates,
};
