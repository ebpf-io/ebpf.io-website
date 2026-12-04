---
date: '2026-12-04T17:00:00.000Z'
title: 'Cloudflare’s eBPF Replatforming Part 6: eBPF’s Business ROI'
description: 'The sixth instalment chronicling Cloudflare’s journey with eBPF, looking at how eBPF provided measurable value across server capacity, operational efficiency, and cost savings.'
path: "/blog/cloudflare-replatforming-6"
ogImage: ogimage6.png
categories:
  - Technology
---

By Cloudflare Engineering

> This series chronicles Cloudflare’s eight-year journey with eBPF from a specialized DDoS tool to the programmable backbone of their global network. It covers everything from contributing to the Linux kernel and technical challenges to business ROI to advice and operational strategies for other companies adopting eBPF.

When Cloudflare started exploring eBPF in 2016, the motivation was primarily technical: eliminate hardware lock-in, reduce CPU overhead, and clean up years of accumulated workarounds. What we didn’t fully anticipate was how a platform decision made for engineering reasons would compound into measurable business value. Eight years later, the numbers across server capacity, operational efficiency, and cost savings tell that story. This blog details the concrete operational metrics achieved, like XDP pipelines capable of mitigating 31.4 Tbps attacks and dropping over 14 billion packets per second with minimal softirq CPU overhead.

## DDoS Mitigation Efficiency

The most dramatic metrics come from L4Drop, our XDP-based DDoS mitigation:

- Packet dropping capacity: XDP can drop 10 million packets per second on a single CPU.
- CPU efficiency: During an 8+ Mpps attack, overall CPU usage rose by only ~10%.
- Scaling efficiency: When incoming packets increased by 40x, softirq CPU usage only increased by ~2x.

This efficiency means we can absorb massive attacks without provisioning proportionally more hardware. In practice, this means we automatically detected and mitigated a then-record 3.8 Tbps DDoS attack in 2024, subsequently mitigating attacks up to a record-breaking 31.4 Tbps in November 2025, mitigated the world’s largest packet-rate attack at 14.1 billion packets per second in October 2025 (for comparison, standard Linux networking (iptables) typically caps out at around 1 million packets per second before starving applications of CPU), and routinely handle multi-terabit, multi-billion-pps attacks without human intervention. The detection-to-mitigation pipeline is fully automated, which directly translates to operational cost savings since no 24/7 DDoS response team is needed for volumetric attacks.

Unlike our previous kernel-bypass solution, which required busy-polling and consumed a dedicated CPU core even when no attack was occurring, XDP-based mitigation is event-driven. The cost scales with actual attack traffic, with near-zero overhead when the network is idle.

## DDoS Detection Speed and Coverage

Moving threat detection to the edge with eBPF dramatically improved our response times. Our dosd (edge denial of service daemon) detects the vast majority of all L3/L4 DDoS attacks locally, with edge packet sampling running at orders-of-magnitude higher rates than our previous centralized system. Since expanding dosd, it also mitigates the majority of all Layer 7 attacks. Immediate local detection means mitigation rules deploy in seconds rather than waiting for centralized analysis.

## Infrastructure Consolidation

Unimog, our XDP-based L4 load balancer, runs on the same general-purpose servers that provide application services. Every edge server runs xdpd, which manages both l4drop and l4lb as XDP programs on the Internet-facing NIC. Incoming packets are processed by the XDP chain (sampler > l4drop > l4lb). If the packet survives l4drop, the load balancer consults a forwarding table and either processes the packet locally or encapsulates and redirects it to another server. After deployment, server load became significantly more uniform across data centers, meaning more value extracted from existing hardware.

Unimog also enables fine-grained load balancing that works around ECMP hashing limitations, ensuring traffic is spread evenly across all servers in a group and maximizing effective fleet capacity.

## IPv4 Cost Savings

Traditional architectures require dedicated egress IPs per server for geolocation support, which is increasingly expensive given IPv4 scarcity. Using our XDP-based load balancer, we implemented "soft-unicast": a single /32 IP address per data center, shared across multiple physical servers by allocating unique source port ranges per server. This allows a single public IP to be shared among dozens of physical servers, materially reducing the number of IPv4 addresses required as the fleet scales.

## Hardware Independence

Our previous DDoS mitigation system was built on a proprietary RDMA stack, creating single-vendor lock-in that made ARM-based servers and newer 25G NICs from other vendors incompatible. XDP runs in native driver mode on any NIC with driver support, including standard commodity servers and ARM-based architectures. Migrating to eBPF/XDP enabled multi-vendor NIC sourcing, ARM server deployments, and hardware choices optimized per generation with no single-vendor supply chain risk.

## Socket and Memory Overhead Reduction

Before BPF socket dispatch, services consumed enormous socket resources. This meant:

- Our DNS resolver was bound to tens of thousands of UDP sockets and IPs to protect against DDoS threats.
- Spectrum required TPROXY plus thousands of sockets to listen on all 65,535 ports.
- Running multiple services per port required creating thousands of individual sockets bound to specific IPs to avoid bind() conflicts.

With BPF socket dispatch (Tubular), services can use a small number of sockets bound to loopback addresses, with the sk_lookup eBPF program steering traffic to the correct socket. Each eliminated socket saves kernel memory (struct sock, sk_buff queues, hash table entries) and reduces the load on the socket lookup path.

## Eliminated Technical Debt

Each of the following replacements represents engineering hours saved on maintenance and debugging:

| Legacy Solution | Operational Burden | eBPF Replacement |
| --- | --- | --- |
| BIND_TO_PREFIX | Custom kernel patch requiring ongoing maintenance | BPF socket dispatch (upstream) |
| TPROXY | Complex setup, difficult to maintain at scale | Tubular (sk_lookup) |
| Tens of thousands of IP bindings | Massive socket overhead | Single socket with BPF dispatch |
| Previous kernel bypass | Vendor-locked, incompatible with new hardware | L4Drop (any XDP-capable NIC) |

## Observability Value

Before ebpf_exporter, we only had kernel counters showing averages. Now we can generate histograms showing actual latency distributions, identify tail latency issues hidden by averages, and set SLOs and alerts on percentiles (for example, "alert if p99 read latency exceeds 10ms").

This has directly enabled us to identify and fix performance issues that were previously invisible, and it improves capacity planning by grounding decisions in actual observed distributions rather than worst-case guesses.

## Conclusion

The metrics from Cloudflare’s production environment underscore the primary advantage of programmable kernel interfaces: the ability to decouple service scalability from underlying hardware and legacy networking API constraints. By processing multi-terabit volumetric attacks directly in the NIC driver via XDP and multiplexing single IPv4 addresses across entire data centers using "soft-unicast," the infrastructure can absorb massive traffic spikes without a proportional increase in CPU utilization, hardware costs, or IP address allocation.

The numbers make a case for eBPF as a platform, but knowing what to build is only part of the challenge. In part 7, we will cover the practical lessons from eight years of production eBPF experience, including what Cloudflare would do differently and what advice is most important to teams starting out.

## Catch up on the series so far

- In [part 1](https://ebpf.io/blog/cloudflare-replatforming-1/), we covered why Cloudflare bet on eBPF as a platform rather than a collection of point solutions.
- In [part 2](https://ebpf.io/blog/cloudflare-replatforming-2/), we looked at the places where standard Linux networking APIs couldn’t support Cloudflare’s requirements, and what the team built to fill those gaps.
- In [part 3](https://ebpf.io/blog/cloudflare-replatforming-3/), we covered the architectural shifts and upstreaming efforts required to build Cloudflare’s eBPF-based network data path.
- In [part 4](https://ebpf.io/blog/cloudflare-replatforming-4/), we looked at how Cloudflare leveraged eBPF to improve its operational posture, including rebuilding observability from the ground up.
- In [part 5](https://ebpf.io/blog/cloudflare-replatforming-5/), we looked at deployment mechanics and operational safeguards required to run eBPF safely in production.
