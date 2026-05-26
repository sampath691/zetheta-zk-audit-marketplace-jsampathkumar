pragma circom 2.1.6;

include "circomlib/circuits/comparators.circom";

template Solvency(n) {
    // Public input to bind the proof to a specific audit request
    // This prevents front-running or reusing proofs across different requests
    signal input request_id;

    // Private financial inputs
    signal input assets;
    signal input liabilities;

    // The output signal matches the public request_id
    signal output bound_request_id;

    // Use GreaterEqThan component for n-bit numbers
    component geq = GreaterEqThan(n);
    geq.in[0] <== assets;
    geq.in[1] <== liabilities;

    // Enforce that assets >= liabilities
    // If this fails, proof generation will fail
    geq.out === 1;

    // Bind output
    bound_request_id <== request_id;
}

// Instantiate with 64-bit numbers (max value ~1.84e19)
// request_id is marked as a public input.
// assets and liabilities are private by default in Circom unless explicitly marked public.
component main {public [request_id]} = Solvency(64);
