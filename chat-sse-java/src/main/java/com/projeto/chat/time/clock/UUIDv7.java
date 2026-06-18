package com.projeto.chat.time.clock;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class UUIDv7 {
    // Permite que usemos apenas 12bits para o contador de sequência
    private final AtomicLong state = new AtomicLong(0L);

    private final Clock clock;
    private final SecureRandom random = new SecureRandom();
    private final static UUIDv7 SHARED = new UUIDv7(Clock.systemUTC());

    UUIDv7(Clock clock){
        this.clock = clock;
    }

    private UUID buildUUID(long timestamp, long sequence) {

        // STEP 1: HIGH BITS CONSTRUCTION (Most Significant Bits)

        // Start with timestamp in the leftmost 48 bits
        // Mask ensures we only use 48 bits: 0xFFFFFFFFFFFF = 48 set bits
        // Left shift by 16 to make room for version (4 bits) + sequence (12 bits)
        long msb = (timestamp & 0xFFFFFFFFFFFFL) << 16;

        // OR in the version field: 7 in binary is 0111
        // 0x7000 = 0111 0000 0000 0000 in binary (version 7 in correct position)
        msb |= 0x7000L;

        // OR in the sequence counter in the lowest 12 bits
        // Mask ensures sequence fits in 12 bits: 0xFFF = 0000 1111 1111 1111
        msb |= (sequence & 0xFFFL);

        // STEP 2: LOW BITS CONSTRUCTION (Least Significant Bits)

        long randomBits = random.nextLong();

        // Set variant bits: must be 10 (binary) per RFC 9562
        // 0x3FFFFFFFFFFFFFFF clears top 2 bits: 00111111...
        // 0x8000000000000000 sets top bit to 1:  10000000...
        // Result: 10xxxxxx... where x = random bits
        long lsb = (randomBits & 0x3FFFFFFFFFFFFFFFL) | 0x8000000000000000L;

        // STEP 3: Construct the UUID from the two 64-bit longs
        return new UUID(msb, lsb);
    }

    public UUID generate() {
        while (true) {
            // STEP 1: Read current generator state.
            //         Format: [52-bit timestamp][12-bit sequence])
            long currentState = state.get();

            // Unsigned right shift extracts upper 52 bits
            long prevTimestamp = currentState >>> 12; // Previous timestamp (64-12 bits)
            // Mask extracts lower 12 bits
            int prevSequence = (int) (currentState & 0xFFFL);

            // STEP 2: Read current epoch value
            long timestamp = this.clock.millis();

            // STEP 3: Calculate next state
            long sequence;

            if (timestamp > prevTimestamp) {
                // SCENARIO 1: Clock advanced to a new millisecond.
                //             Reset sequence counter to 0.
                sequence = 0;
            }
            else {
                // SCENARIO 2: Either same millisecond OR clock moved backward (NTP adjustment).
                //             In both cases, preserve monotonicity by:
                //             1. Using the previous timestamp (ignore backward movement)
                //             2. Incrementing the sequence counter
                timestamp = prevTimestamp;
                sequence = prevSequence + 1;

                // Boundary Check: Sequence counter is only 12 bits (0-4095)
                if (sequence > 0xFFF) {
                    // If we've generated 4096 UUIDs in the same millisecond,
                    // we use Spin-wait until the clock advances.
                    // Thread.onSpinWait() hints to the CPU that we're in a busy-wait loop
                    while (clock.millis() <= prevTimestamp) {
                        Thread.onSpinWait();
                    }

                    // Retry with the new timestamp
                    continue;
                }
            }

            // STEP 4: Pack the new state.
            //         Format: [52-bit timestamp][12-bit sequence])
            long nextState = (timestamp << 12) | sequence;

            // STEP 5: Update State atomically.
            //         compareAndSet ensures that if another thread modified state between
            //         our read and this update, we'll retry the entire operation.
            if (state.compareAndSet(currentState, nextState)) {

                // STEP 5: Encode values into UUID
                return buildUUID(timestamp, sequence);
            }

            // At this point CAS failed.
            // Retry with the new state
        }
    }

    public static UUID randomUUID(){
        return  SHARED.generate();
    }
}
