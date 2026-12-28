import type { Client } from "pg";

type Stream = { cork?: () => void; write: (data: Uint8Array, ...rest: unknown[]) => unknown };

// Sends queries as one packet on Workers, where the driver cannot turn off packet delays
export function joinWrites(client: Client) {
  const { stream } = (client as unknown as { connection: { stream: Stream } }).connection;
  if (stream.cork) return;
  const write = stream.write.bind(stream);
  let held: Uint8Array[] = [];
  const flush = () => {
    if (held.length) write(Buffer.concat(held));
    held = [];
  };
  stream.write = (data, ...rest) => {
    if (rest.length) {
      flush();
      return write(data, ...rest);
    }
    if (!held.length) queueMicrotask(flush);
    held.push(data);
    return true;
  };
}
