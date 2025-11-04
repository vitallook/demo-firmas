import type { Address, Hash } from "viem";

export type EtherscanTX = {
  blockNumber: string;
  timeStamp: number;
  hash: Hash;
  from: Address;
  to: Address;
  value: string;
  input: Hash;
  confirmations: string;
};

export type EtherscanResponse =
  | {
      status: "1";
      message: "OK";
      result: EtherscanTX[];
    }
  | { status: "0"; message: "NOTOK"; result: string };

export type ServerResponse<T> =
  | { status: "ok"; result: T }
  | { status: "error"; message: string };

export type MinTransaction = Pick<
  EtherscanTX,
  "hash" | "timeStamp" | "confirmations"
>;
