interface AssistantDraft {
	action: "PREFILL_PARCEL_FORM";
	fields: {
		pickupDistrict: string;
		deliveryDistrict: string;
		category: string;
		weight: string;
	};
	quote: {
		totalFee: number;
		estimatedDelivery: string;
	};
}

interface BackendResponse {
	success?: unknown;
	reply?: unknown;
	bookingDraft?: unknown;
	error?: unknown;
	message?: unknown;
}

interface ChatMessage {
	role: "user" | "assistant";
	content: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

const isAssistantDraft = (value: unknown): value is AssistantDraft => {
	if (!isRecord(value) || !isRecord(value.fields)) return false;
	const { pickupDistrict, deliveryDistrict, category, weight } = value.fields;
	const parsedWeight = typeof weight === "string" ? Number(weight) : Number.NaN;
	const quote = isRecord(value.quote) ? value.quote : null;
	return (
		value.action === "PREFILL_PARCEL_FORM" &&
		typeof pickupDistrict === "string" &&
		pickupDistrict.trim().length > 0 &&
		pickupDistrict.length <= 100 &&
		typeof deliveryDistrict === "string" &&
		deliveryDistrict.trim().length > 0 &&
		deliveryDistrict.length <= 100 &&
		typeof category === "string" &&
		category.trim().length > 0 &&
		category.length <= 100 &&
		typeof weight === "string" &&
		Number.isFinite(parsedWeight) &&
		parsedWeight >= 0.1 &&
		parsedWeight <= 50 &&
		quote !== null &&
		typeof quote.totalFee === "number" &&
		Number.isFinite(quote.totalFee) &&
		quote.totalFee >= 0 &&
		typeof quote.estimatedDelivery === "string" &&
		quote.estimatedDelivery.trim().length > 0 &&
		quote.estimatedDelivery.length <= 80
	);
};

const normalizeChatBody = (
	body: Record<string, unknown>,
): { message: string } | { messages: ChatMessage[] } | null => {
	if (body.message !== undefined && body.messages !== undefined) return null;

	if (typeof body.message === "string") {
		const message = body.message.trim();
		return message.length > 0 && message.length <= 800 ? { message } : null;
	}

	if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 6) {
		return null;
	}

	const messages: ChatMessage[] = [];
	let totalCharacters = 0;

	for (const item of body.messages) {
		if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant")) {
			return null;
		}
		if (typeof item.content !== "string") return null;

		const content = item.content.trim();
		if (!content || content.length > 800) return null;
		totalCharacters += content.length;
		if (totalCharacters > 2400) return null;

		messages.push({ role: item.role, content });
	}

	return messages[messages.length - 1]?.role === "user" ? { messages } : null;
};

export async function POST(request: Request) {
	const maxBodyBytes = 12 * 1024;
	const contentLength = Number(request.headers.get("content-length"));
	if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
		return Response.json({ error: "Conversation history is too large." }, { status: 413 });
	}

	const reader = request.body?.getReader();
	if (!reader) {
		return Response.json({ error: "A request body is required." }, { status: 400 });
	}

	const chunks: Uint8Array[] = [];
	let totalBytes = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			totalBytes += value.byteLength;
			if (totalBytes > maxBodyBytes) {
				await reader.cancel();
				return Response.json(
					{ error: "Conversation history is too large." },
					{ status: 413 },
				);
			}
			chunks.push(value);
		}
	} catch {
		return Response.json({ error: "Invalid request body." }, { status: 400 });
	}

	const bytes = new Uint8Array(totalBytes);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}

	let body: unknown;
	try {
		body = JSON.parse(new TextDecoder().decode(bytes));
	} catch {
		return Response.json({ error: "Invalid request body." }, { status: 400 });
	}

	if (!isRecord(body)) {
		return Response.json({ error: "Invalid request body." }, { status: 400 });
	}

	const chatBody = normalizeChatBody(body);
	if (!chatBody) {
		return Response.json(
			{ error: "Send a message or up to 6 recent messages within the chat limits." },
			{ status: 400 },
		);
	}

	const backendUrl = (
		process.env.BACKEND_API_URL?.trim() || process.env.NEXT_PUBLIC_API_URL?.trim()
	)?.replace(/\/+$/, "");

	if (!backendUrl) {
		return Response.json(
			{ error: "The support service is not configured." },
			{ status: 503 },
		);
	}

	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 32_000);

	try {
		const response = await fetch(`${backendUrl}/api/v1/assistant/chat`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(chatBody),
			cache: "no-store",
			signal: controller.signal,
		});

		let responseBody: unknown;
		try {
			responseBody = await response.json();
		} catch {
			return Response.json(
				{ error: "The support service returned an invalid response." },
				{ status: 502 },
			);
		}
		if (!isRecord(responseBody)) {
			return Response.json(
				{ error: "The support service returned an invalid response." },
				{ status: 502 },
			);
		}
		const data = responseBody as BackendResponse;

		if (!response.ok) {
			const error =
				typeof data.error === "string"
					? data.error
					: typeof data.message === "string"
						? data.message
						: "The support service is temporarily unavailable.";
			return Response.json({ error }, { status: response.status });
		}

		if (data.success !== true || typeof data.reply !== "string" || !data.reply.trim()) {
			return Response.json(
				{ error: "The support service returned an invalid reply." },
				{ status: 502 },
			);
		}
		if (data.bookingDraft !== undefined && !isAssistantDraft(data.bookingDraft)) {
			return Response.json(
				{ error: "The support service returned an invalid parcel draft." },
				{ status: 502 },
			);
		}

		const bookingDraft = isAssistantDraft(data.bookingDraft)
			? {
					action: "PREFILL_PARCEL_FORM" as const,
					fields: {
						pickupDistrict: data.bookingDraft.fields.pickupDistrict.trim(),
						deliveryDistrict: data.bookingDraft.fields.deliveryDistrict.trim(),
						category: data.bookingDraft.fields.category.trim(),
						weight: data.bookingDraft.fields.weight,
					},
					quote: {
						totalFee: data.bookingDraft.quote.totalFee,
						estimatedDelivery: data.bookingDraft.quote.estimatedDelivery.trim(),
					},
				}
			: undefined;

		return Response.json({
			reply: data.reply,
			...(bookingDraft ? { bookingDraft } : {}),
		});
	} catch {
		return Response.json(
			{
				error: controller.signal.aborted
					? "The support service timed out. Please try again."
					: "Unable to connect to the support service. Please try again.",
			},
			{ status: controller.signal.aborted ? 504 : 502 },
		);
	} finally {
		clearTimeout(timeout);
	}
}
