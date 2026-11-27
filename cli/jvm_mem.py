#!/usr/bin/env python3
"""JVM container memory and -XX:MaxRAMPercentage sizing calculator for Kubernetes Pods."""

import argparse


def calculate_jvm_memory(limit_mib: int, heap_pct: float = 75.0) -> dict:
    """Calculate JVM heap and non-heap headroom for a given container memory limit."""
    if limit_mib <= 0 or not (10.0 <= heap_pct <= 90.0):
        raise ValueError("limit_mib > 0 and heap_pct between 10 and 90 are required.")

    heap_mib = limit_mib * (heap_pct / 100.0)
    non_heap_mib = limit_mib - heap_mib
    return {
        "limit_mib": limit_mib,
        "heap_pct": heap_pct,
        "heap_mib": heap_mib,
        "non_heap_mib": non_heap_mib,
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Size JVM heap (-XX:MaxRAMPercentage) inside Kubernetes containers."
    )
    parser.add_argument("--limit-mib", type=int, required=True, help="Container memory limit in MiB")
    parser.add_argument("--heap-pct", type=float, default=75.0, help="MaxRAMPercentage (default: 75.0)")
    args = parser.parse_args()

    res = calculate_jvm_memory(args.limit_mib, args.heap_pct)
    print(f"Container Limit      : {res['limit_mib']} MiB")
    print(f"Max Heap ({res['heap_pct']:.0f}%)       : {res['heap_mib']:.0f} MiB")
    print(f"Non-Heap Headroom    : {res['non_heap_mib']:.0f} MiB (Metaspace, Threads, Direct, OS)")
    print(f"Recommended JVM Flag : -XX:MaxRAMPercentage={res['heap_pct']:.1f}")
    print("\nWeb calculator: https://opshubs.space/tools/jvm-container-memory-calculator/")


if __name__ == "__main__":
    main()
