import type {
  ChallengeResponse as ContractChallengeResponse,
  EncryptedLoginEnvelope as ContractEncryptedLoginEnvelope,
  LoginMethod as ContractLoginMethod,
  LoginOptions as ContractLoginOptions,
  LoginResponse as ContractLoginResponse,
} from "@/contracts-snapshot";

/**
 * 登录域类型统一复用本仓 `src/contracts-snapshot` 契约快照（C02）。
 * 本地别名仅保留既有导出名，供 `@/types` 与既有 apis/hooks 路径不变；
 * 页面模型与适配投影仍在本文件外定义，未改动 API client / Query key / UI。
 */
export type LoginMethod = ContractLoginMethod;
export type LoginOptions = ContractLoginOptions;
export type LoginChallenge = ContractChallengeResponse;
export type EncryptedLoginEnvelope = ContractEncryptedLoginEnvelope;
export type LoginResponse = ContractLoginResponse;
