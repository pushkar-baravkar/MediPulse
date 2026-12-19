const notFoundHandler = (req, res) => {
	return res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

const errorHandler = (error, _req, res, next) => {
	if (res.headersSent) {
		return next(error);
	}

	const isMalformedJson = error?.type === "entity.parse.failed";
	const isDuplicateKey = error?.code === 11000;
	const statusCode =
		isMalformedJson ? 400 :
		isDuplicateKey ? 409 :
		error?.name === "ValidationError" || error?.name === "CastError" ? 400 :
		Number.isInteger(error?.statusCode) && error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode :
		Number.isInteger(error?.status) && error.status >= 400 && error.status < 600 ? error.status :
		500;

	if (statusCode >= 500) {
		console.error("Unhandled request error:", error);
	}

	const message = statusCode >= 500
		? "Internal server error"
		: isDuplicateKey
			? "A record with the provided value already exists"
			: error.message || "Request failed";
	return res.status(statusCode).json({ error: message });
};

export { notFoundHandler, errorHandler };
