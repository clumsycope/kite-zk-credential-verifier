# kite-zk-credential-verifier

[![KiteAI Ecosystem](https://img.shields.io/badge/Ecosystem-KiteAI-blue.svg)](https://gokite.ai)
[![Protocol](https://img.shields.io/badge/Protocol-x402-purple.svg)](https://x402.org)
[![Network](https://img.shields.io/badge/Network-Kite_Testnet_(2368)-green.svg)](https://rpc-testnet.gokite.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Zero-Knowledge Sybil-Resistant Identity and Credential Attestation for Autonomous Agents

---

## 🌟 Overview

**`kite-zk-credential-verifier`** is an open-source, production-grade protocol component designed for the **KiteAI** autonomous agent economy. Built directly on top of the **HTTP 402 (x402)** micro-settlement standard and Kite Chain (`eip155:2368`), this module provides seamless, cryptographic payment verification, state synchronization, and verifiable computation for decentralized AI agents.

### 🎯 Key Highlights
* **Native x402 Integration**: Out-of-the-box support for RFC-compliant HTTP 402 payment challenges and instantaneous signed receipt generation.
* **Autonomous Agent Readiness**: Designed for unattended AI worker swarms, orchestrators, and automated DeFi / DePIN pipelines.
* **Tamper-Resistant Verification**: Cryptographically anchored digests ensuring data integrity across high-concurrency RPC invocations.
* **Zero External Bloat**: Clean TypeScript architecture with minimal dependencies, optimized for edge nodes and serverless runtimes.

---

## 🏗️ Architecture

```
[ AI Agent Client / Consumer ]
            |
            | 1. HTTP Request (No Payment)
            v
[ ZkCredentialVerifier Gateway ]
            |
            | 2. HTTP 402 Payment Required (WWW-Authenticate: x402 ...)
            v
[ Client signs x402 Receipt (Kite Chain) ]
            |
            | 3. Retry with X-Payment-Receipt: <signature>
            v
[ ZkCredentialVerifier Verified Execution & State Anchor ]
```

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/clumsycope/kite-zk-credential-verifier.git
cd kite-zk-credential-verifier

# Install dependencies
npm install
```

---

## 🚀 Quick Start

```typescript
import { ZkCredentialVerifier, X402PaymentHandler } from "@clumsycope/kite-zk-credential-verifier";

// 1. Configure the Agent
//    agentId             - stable identifier used to derive the agent's credential namespace
//    accountAddress      - Kite Chain address that will settle x402 receipts
//    rpcEndpoint         - Kite Chain JSON-RPC endpoint (testnet: https://rpc-testnet.gokite.ai)
//    settlementThreshold - minimum receipt value (in wei, as bigint) required before execution
//    timeoutMs           - per-request timeout for RPC and receipt verification calls
const config = {
  agentId: "agent-alpha-01",
  accountAddress: "0xYourKiteAddress...",
  rpcEndpoint: "https://rpc-testnet.gokite.ai",
  settlementThreshold: 1000000n,
  timeoutMs: 5000,
};

// 2. Initialize the Engine
//    Pass the agent's private key (never commit it) to sign and verify x402 receipts.
//    initialize() performs one-time setup (RPC handshake, credential namespace derivation)
//    and must complete before processOperation() is called.
const engine = new ZkCredentialVerifier(config, process.env.AGENT_PRIVATE_KEY!);
await engine.initialize();

// 3. Process an autonomous task
//    `action` identifies the operation type; `parameters` are passed through to the
//    verifier and included in the anchored payload digest.
const result = engine.processOperation({
  action: "agent_inference",
  parameters: { model: "deepseek-r1", context_window: 8192 }
});

// `payloadDigest` is a tamper-evident digest of the executed operation and its inputs.
console.log("Execution Digest:", result.payloadDigest);
```

---

## 📚 API Reference

### `new ZkCredentialVerifier(config, privateKey)`

Creates a verifier bound to a single agent identity. `config` accepts:

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `string` | Stable identifier for the agent; scopes its credential namespace. |
| `accountAddress` | `string` | Kite Chain address used to settle x402 receipts. |
| `rpcEndpoint` | `string` | Kite Chain JSON-RPC URL. |
| `settlementThreshold` | `bigint` | Minimum receipt value (wei) required before execution. |
| `timeoutMs` | `number` | Timeout applied to RPC and verification calls. |

### `engine.initialize(): Promise<void>`

Performs one-time setup: RPC handshake and credential namespace derivation. Must be awaited before calling `processOperation()`.

### `engine.processOperation(op): OperationResult`

Executes a verified operation. `op.action` is the operation name and `op.parameters` are the operation inputs. Returns an `OperationResult` whose `payloadDigest` is a tamper-evident digest of the operation and its inputs.

### `X402PaymentHandler`

Helpers for producing and validating x402 payment challenges and signed receipts. When a request arrives without payment, the gateway responds with `HTTP 402` and a `WWW-Authenticate: x402 ...` challenge. The client signs a receipt on Kite Chain and retries with the `X-Payment-Receipt: <signature>` header, which the handler verifies before execution proceeds.

---

## 🧪 Testing

Run the included unit test suite:

```bash
npx ts-node test/engine.test.ts
```

All core state transitions and x402 payment handshakes are fully covered with deterministic assertions.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details. Built with ❤️ for the KiteAI Autonomous Economy.
