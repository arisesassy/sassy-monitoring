"use client";

import { useState } from "react";
import { SessionTable } from "@/components/history/session-table";
import { SessionDetail } from "@/components/history/session-detail";
import { SessionsProvider, useSessions } from "@/lib/hooks/use-sessions";

function HistoryPageContent() {
  const { sessions, isLoading } = useSessions();
  const [selectedId, setSelectedId] = useState<string>("");

  // Set selectedId ke session pertama saat data loaded
  const effectiveSelectedId = selectedId || (sessions.length > 0 ? sessions[0].id : "");
  const selectedSession = sessions.find((s) => s.id === effectiveSelectedId) || sessions[0];

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Memuat data sesi...</p>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Belum ada data sesi.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SessionTable
        sessions={sessions}
        selectedId={effectiveSelectedId}
        onSelectSession={setSelectedId}
      />
      {selectedSession && <SessionDetail session={selectedSession} />}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <SessionsProvider>
      <HistoryPageContent />
    </SessionsProvider>
  );
}
