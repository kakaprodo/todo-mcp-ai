export default function ChatbotPanel() {
    return (
        <div className="flex h-full min-h-screen flex-col rounded-md border border-(--washed) bg-white/85  backdrop-blur">
            <div className="flex items-center justify-between border-b border-(--washed) px-6 py-5">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-(--accent-3)">
                        Studio assistant
                    </p>
                    <h2 className="text-xl font-semibold">
                        Todo companion
                    </h2>
                </div>
                <span className="rounded-md border border-(--washed) px-3 py-1 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)]">
                    Offline
                </span>
            </div>
            <div className="flex-1 px-6 py-5">
                <div className="flex h-full min-h-70 items-center justify-center rounded-md border border-dashed border-(--washed) bg-white/70 text-sm text-[color:var(--accent-2)]">
                    Messages will appear here.
                </div>
            </div>
            <div className="border-t border-(--washed) p-6">
                <div className="flex items-center gap-3 rounded-md border border-(--washed) bg-white px-4 py-3 shadow-sm">
                    <input
                        className="w-full bg-transparent text-sm text-(--ink) focus:outline-none"
                        placeholder="Ask the assistant..."
                    />
                    <button
                        type="button"
                        className="rounded-md bg-(--accent-2) px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#223f40]"
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
}
