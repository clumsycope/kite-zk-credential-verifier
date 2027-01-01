import assert from "assert";
import { ZkCredentialVerifier } from "../src/core/engine";
import { X402PaymentHandler } from "../src/x402/client";
import { X402PaymentRequirement } from "../src/types";

/**
 * End-to-end smoke tests for the `kite-zk-credential-verifier` package.
 *
 * The suite exercises three flows against the mock/private-key setup:
 *  1. Processing an unverified operation, which must be recorded as `PENDING`
 *     with a generated `op_`-prefixed identifier.
 *  2. Generating and verifying an x402 payment receipt for a settlement
 *     requirement (payer must match the configured account address).
 *  3. Re-processing an operation with a verified receipt, which must transition
 *     the record to `VERIFIED` and be reflected in the engine statistics.
 *
 * The shared verifier is initialized once with a deterministic agent id,
 * account address, and settlement threshold so each flow observes the same
 * configuration. Assertions are written against the public engine API only,
 * making this file a minimal usage reference for consumers.
 */

function runTests() {
  console.log("Running test suite for kite-zk-credential-verifier...");

  // Shared verifier configuration used across all test cases.
  const config = {
    agentId: "test-agent-001",
    accountAddress: "0x1111111111111111111111111111111111111111",
    rpcEndpoint: "https://rpc-testnet.gokite.ai",
    settlementThreshold: 1000000n,
    timeoutMs: 5000,
  };

  const engine = new ZkCredentialVerifier(config, "mock-private-key-12345");
  engine.initialize();

  // Test 1: Operation processing
  // Without a receipt the operation must be queued as PENDING and receive a
  // generated `op_`-prefixed identifier.
  const op = engine.processOperation({ action: "test_inference", query: "kite-protocol" });
  assert.strictEqual(op.status, "PENDING");
  assert.ok(op.id.startsWith("op_"));

  // Test 2: x402 receipt generation & verification
  const handler = new X402PaymentHandler("test-key", config.accountAddress);
  // Settlement requirement: 500000 token units to the payee, expiring in 60s.
  // The nonce is fixed so receipt verification is deterministic across runs.
  const requirement: X402PaymentRequirement = {
    scheme: "x402",
    network: "kite-testnet",
    chainId: 2368,
    payee: "0x2222222222222222222222222222222222222222",
    amount: 500000n,
    tokenAddress: "0x0000000000000000000000000000000000000000",
    nonce: "nonce-9988",
    expiry: Date.now() + 60000,
  };

  const receipt = handler.generateReceipt(requirement);
  assert.strictEqual(receipt.payer, config.accountAddress);
  assert.ok(handler.verifyReceipt(receipt, requirement));

  // Test 3: Verified operation processing
  // Supplying a valid receipt should immediately mark the record as VERIFIED.
  const verifiedOp = engine.processOperation({ action: "paid_execution" }, receipt);
  assert.strictEqual(verifiedOp.status, "VERIFIED");

  // Aggregate stats should account for both operations, only one verified.
  const stats = engine.getStats();
  assert.strictEqual(stats.totalRecords, 2);
  assert.strictEqual(stats.verifiedCount, 1);

  console.log("✅ All kite-zk-credential-verifier test assertions passed successfully!");
}

runTests();
