/**
 * T-P3-029 文档签名字段白名单（契约草案轮廓，待后端证据落地）。
 *
 * 本机无文档签名表/列/读取端点/公钥分发入口：这里只登记目标侧 n14c 响应体
 * 逐项核对过的七个字段名与中文说明，不固化示例哈希、签名值或时间戳，不生成
 * 伪造值，不宣称验签通过。字段语义以后续后端契约为准。
 */
export const DOC_SIGNATURE_FIELDS = [
  {
    key: "content_hash",
    label: "内容哈希",
    description: "被签名制品内容的完整性摘要。",
  },
  {
    key: "hash_version",
    label: "哈希版本",
    description: "哈希算法与口径的版本标识。",
  },
  {
    key: "key_id",
    label: "密钥标识",
    description: "签发公钥的标识；公钥分发入口本机未核验。",
  },
  {
    key: "payload",
    label: "签名信封",
    description: "被签名的 JSON 字符串信封。",
  },
  {
    key: "signature",
    label: "签名值",
    description: "签名字节串；本机不生成、不留存样本值。",
  },
  {
    key: "signed",
    label: "是否已签名",
    description: "布尔值；仅表示是否附签，不代表校验结论。",
  },
  {
    key: "signed_at",
    label: "签发时间",
    description: "epoch 毫秒时间戳；本机不落样本时间。",
  },
] as const;

export type DocSignatureFieldKey = (typeof DOC_SIGNATURE_FIELDS)[number]["key"];

/** 白名单字段键集合，供轮廓渲染与护栏对照使用。 */
export const DOC_SIGNATURE_FIELD_KEYS: DocSignatureFieldKey[] =
  DOC_SIGNATURE_FIELDS.map((field) => field.key);
