import { useCallback, useEffect, useState } from "react";
import { command, desktop } from "./bridge";

export interface RunningApp {
  id: string;
  name: string;
  instances: number;
  canClose: boolean;
}

export function useRunningApps() {
  const [running, setRunning] = useState<RunningApp[]>([]);
  const refreshRunning = useCallback(async () => {
    if (!desktop) return;
    const next = await command<RunningApp[]>("get_running_apps");
    if (!Array.isArray(next)) return;
    setRunning(current => current.length === next.length && current.every((app, index) => {
      const item = next[index];
      return app.id === item.id && app.name === item.name && app.instances === item.instances && app.canClose === item.canClose;
    }) ? current : next);
  }, []);
  useEffect(() => {
    if (!desktop) return;
    void refreshRunning().catch(() => {});
    const poll = () => {
      if (!document.hidden) void refreshRunning().catch(() => {});
    };
    const timer = setInterval(poll, 3000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [refreshRunning]);
  return { running, refreshRunning };
}
