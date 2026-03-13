export default function ChatbotPanel() {
    return (
        <div className="flex h-full min-h-[520px] flex-col rounded-[32px] border border-[color:var(--washed)] bg-white/85 shadow-[0_45px_110px_-70px_rgba(27,20,16,0.7)] backdrop-blur">
            <div className="flex items-center justify-between border-b border-[color:var(--washed)] px-6 py-5">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--accent-3)]">
                        Studio assistant
                    </p>
                    <h2 className="text-xl font-semibold">
                        Todo companion
                    </h2>
                </div>
                <span className="rounded-full border border-[color:var(--washed)] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)]">
                    Offline
                </span>
            </div>
            <div className="flex-1 px-6 py-5">
                <div className="flex h-full min-h-[280px] items-center justify-center rounded-3xl border border-dashed border-[color:var(--washed)] bg-white/70 text-sm text-[color:var(--accent-2)]">
                    Messages will appear here.
                </div>
            </div>
            <div className="border-t border-[color:var(--washed)] p-6">
                <div className="flex items-center gap-3 rounded-full border border-[color:var(--washed)] bg-white px-4 py-3 shadow-sm">
                    <input
                        className="w-full bg-transparent text-sm text-[color:var(--ink)] focus:outline-none"
                        placeholder="Ask the assistant..."
                    />
                    <button
                        type="button"
                        className="rounded-full bg-[color:var(--accent-2)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#223f40]"
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
}
