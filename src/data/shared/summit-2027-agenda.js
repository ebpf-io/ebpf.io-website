// Agenda for eBPF Summit 2027: Security Edition, from the "Run of Show" tab of the
// organisers' planning sheet. Times are UK time; on January 27 that is GMT (UTC+0).
// Rows with isHidden: true (unconfirmed keynotes and the break between them and the
// first session) are kept so they can be switched on once speakers are announced.
// photo is the file name (without .webp) in components/pages/summit-2027/agenda/images.

const agenda = [
  {
    startsAt: '2027-01-27T09:00:00Z',
    endsAt: '2027-01-27T09:10:00Z',
    duration: 10,
    type: 'welcome',
    title: 'Welcome',
  },
  {
    startsAt: '2027-01-27T09:10:00Z',
    endsAt: '2027-01-27T09:30:00Z',
    duration: 20,
    type: 'keynote',
    title: 'Keynote',
    isHidden: true,
  },
  {
    startsAt: '2027-01-27T09:30:00Z',
    endsAt: '2027-01-27T09:50:00Z',
    duration: 20,
    type: 'keynote',
    title: 'Keynote',
    isHidden: true,
  },
  {
    startsAt: '2027-01-27T09:50:00Z',
    endsAt: '2027-01-27T10:00:00Z',
    duration: 10,
    type: 'break',
    title: 'Break',
    isHidden: true,
  },
  {
    startsAt: '2027-01-27T10:00:00Z',
    endsAt: '2027-01-27T10:20:00Z',
    duration: 20,
    type: 'session',
    title: 'Agentless Kernel Security Telemetry',
    speakers: [
      {
        name: 'Enzo Venturi',
        tagline: 'CNCF Ambassador',
        photo: 'enzo-venturi',
      },
    ],
    description: [
      "A security hook fires. The kernel observes the event, but the telemetry pipeline may never export it. Traditional security telemetry relies on perf-event arrays or BPF ring buffers, with userspace consumers responsible for draining, processing, and forwarding events. Under sustained workloads, buffer exhaustion, scheduling delays, and exporter availability can affect what ultimately leaves the node. Linux 7.3 introduces a different path through the bpf_ksock_* kfuncs. Sleepable BPF LSM programs can transmit UDP telemetry directly through reference-counted kernel sockets, initialized by BPF_PROG_TYPE_SYSCALL programs and retained through map-owned kptrs. Pinned BPF links and maps can keep this export path operational without a continuously running userspace exporter. But bypassing userspace changes the cost model. bpf_ksock_send() performs nonblocking, best-effort network transmission from the security hook itself, replacing buffered handoff with work on the hook's execution path. We'll explore what it takes to build a kernel-native security telemetry pipeline, how its lifecycle differs from conventional userspace-driven architectures, and what guarantees remain when the kernel itself becomes responsible for exporting security events.",
    ],
  },
  {
    startsAt: '2027-01-27T10:20:00Z',
    endsAt: '2027-01-27T10:25:00Z',
    duration: 5,
    type: 'lightning',
    title: 'Auto XDP: Lessons from Building (and Breaking) an Open Source XDP Host Firewall',
    speakers: [
      {
        name: 'Yunheng Liu',
        tagline: 'Creator and maintainer, Auto XDP',
        photo: 'yunheng-liu',
      },
    ],
    description: [
      "Most XDP firewall demos stop at \"drop packets fast.\" Running one on real internet-facing servers raises harder questions: how do you keep policy in sync with what is actually listening, preserve return traffic without a heavy userspace daemon, and make sure attackers can't simply walk around the filter? This talk walks through Auto XDP, an MPL-2.0 eBPF/XDP firewall that discovers listening TCP/UDP sockets and keeps XDP policy aligned with them, falling back to nftables when XDP can't attach. I'll cover the design (prog_array tail-call dispatch into per-protocol handler plugins, per-CPU token-bucket rate limiting, connection tracking in a TC egress program, TOML config) and the lessons: moving filtering into XDP cut CPU on a production proxy host from ~88% to ~1.5%; three bypasses found and patched (TCP ACK bypass, UDP source-port spoofing, IPv6 fragment pass-through); and the limits that remain, such as SYN-flood half-open exhaustion, and why per-host XDP doesn't replace upstream scrubbing.",
    ],
  },
  {
    startsAt: '2027-01-27T10:25:00Z',
    endsAt: '2027-01-27T10:45:00Z',
    duration: 20,
    type: 'session',
    title: 'Leveling the playing field - maximizing kernel BTF for attack signature identification',
    speakers: [
      {
        name: 'Alan Maguire',
        tagline: 'Linux kernel engineer working mostly on BPF',
        photo: 'alan-maguire',
      },
    ],
    description: [
      'When constructing attacks against open-source projects like the Linux kernel, the entire kernel is available for potential exploitation. Traditionally only a subset of it - functions that were not optimized/inlined - was available for deep analysis via BPF, since BTF is the gating factor for high-performance fprobes. However new developments - such as inline function site BTF and more accurate true signatures, and upcoming BTF for Rust modules - will help level the playing field and ensure more complete analysis is possible since this info always travels with the kernel itself. This talk describes this growth of kernel type/function metadata and why it matters for identifying attack signatures.',
    ],
  },
  {
    startsAt: '2027-01-27T10:45:00Z',
    endsAt: '2027-01-27T10:50:00Z',
    duration: 5,
    type: 'lightning',
    title: 'Threat-modelling an eBPF datapath on a multi-tenant hypervisor',
    speakers: [
      {
        name: 'Tu Do Anh',
        tagline: 'FPT Smart Cloud, Cloud Engineer',
        photo: 'tu-do-anh',
      },
    ],
    description: [
      'We built a private path from tenant VMs to object storage on our OpenStack cloud. A TC ingress eBPF program on each VM’s tap device steers S3 traffic into a network namespace on the hypervisor. There, a small Rust forwarder adds a PROXY protocol header that carries the tenant’s identity. The whole stack is open source: Aya, OVN and Open vSwitch, HAProxy and Ceph RGW.',
      'The verifier accepted the program. Then we wrote the threat model, and it found 18 risks. Almost none of them were in the eBPF code itself. A few weeks later, none of the 18 was fully closed and six were partly fixed. One we had simply got wrong, because we hadn’t read our own code closely enough.',
      'In this talk we walk through the findings that mattered most:',
      'The hook bypasses security groups. It runs before Open vSwitch, so security group rules no longer apply, and guest packets now reach the host kernel’s TCP stack. We show a deny rule that steered traffic ignores.',
      'Identity is decided outside the kernel. The forwarder sets the tenant identity in user space, and the next hop trusts it. We send a forged header from a host that isn’t a hypervisor and show what the edge does with it.',
      'The loader has a cost. Every hypervisor now runs a privileged root process. We look at what happens to tenants when it dies, and whether the path fails open or fails closed.',
      'Runtime tools have blind spots. Tetragon policies in audit mode can watch the loader, but they can’t see what happens inside our own TC program.',
      'We finish with the scorecard and the five questions we now ask before attaching any eBPF program to a tenant’s interface.',
    ],
  },
  {
    startsAt: '2027-01-27T10:50:00Z',
    endsAt: '2027-01-27T11:10:00Z',
    duration: 20,
    type: 'session',
    title: 'Namespace-Scoped Export in Cilium ClusterMesh',
    speakers: [
      {
        name: 'Krunal Jain',
        tagline: 'Senior Software Engineer, Apple',
        photo: 'krunal-jain',
      },
    ],
    description: [
      'Cilium enforces network policy in the eBPF datapath by mapping an IP address to a security identity and matching that identity against label-based rules. In Cilium ClusterMesh, every cluster replicates its endpoints and identities to every other cluster by default. Each peer therefore learns about every workload in the mesh and loads that state into its agent and its datapath maps, whether or not any policy or traffic involves those workloads. This talk covers the security semantics of limiting that replication. It is based on CFP-39876, the public Cilium design proposal for namespace-based export control, which I authored and which is live in Cilium 1.20: a cluster exports only the namespaces annotated as global, with a cluster-wide default, and the filter is applied once, at the exporting cluster. The filter is small. The consequences for policy are the substance of the talk.',
    ],
  },
  {
    startsAt: '2027-01-27T11:10:00Z',
    endsAt: '2027-01-27T11:15:00Z',
    duration: 5,
    type: 'lightning',
    title: 'Killing the Wrong Socket: How an eBPF Program Silently Changed a Live UDP Port',
    speakers: [
      {
        name: 'Maxim Skokov',
        tagline: 'Cilium org member, Linux kernel contributor',
        photo: 'maxim-skokov',
      },
    ],
    description: [
      "A datapath program treated a reverse-NAT entry as proof that a socket was still talking to a backend, and the kernel destroyed a live socket. The socket had never been connected, and the kernel released its local port, so the source port changed under an application that made no call of its own. Cilium's socket termination feature kills sockets that point at a backend which is going away. The check that picks the victims assumed a reverse-NAT entry means the socket is connected. It does not: any unconnected sendto() to a Service creates one, and the entry outlives a disconnect and a reconnect elsewhere. Deleting a backend therefore destroyed sockets that were never connected to it. The downstream report that opened the bug covers the rest: bpf_sock_destroy() leads to udp_abort(), the socket is unhashed and its port released, and protocols that quote the client's reply port in the payload, like EPICS PVAccess, never recover. I'll show the socket path, the fix that shipped in Cilium 1.20.3, and why this is a trust boundary question: one wrong assumption about kernel state turns a policy action into a silent outage. Bug: cilium/cilium#48564 Fix: cilium/cilium#48725.",
    ],
  },
  {
    startsAt: '2027-01-27T11:15:00Z',
    endsAt: '2027-01-27T11:25:00Z',
    duration: 10,
    type: 'break',
    title: 'Break',
  },
  {
    startsAt: '2027-01-27T11:25:00Z',
    endsAt: '2027-01-27T11:45:00Z',
    duration: 20,
    type: 'session',
    title: 'Fork, Attack, Diff: Finding Attack Shapes in eBPF Telemetry by Forking a Live Cluster',
    speakers: [
      {
        name: 'Gary Becigneul',
        tagline: 'Senior AI Researcher - Cisco Systems',
        photo: 'gary-becigneul',
      },
    ],
    description: [
      'Would this have happened anyway?',
      'It is the hardest question about any suspicious Tetragon event. Answering it takes the same cluster, in the same state, without the attack, and a cluster that has been running for hours cannot be rebooted into that state. We fork it instead.',
      'Using k7d, an open-source engine that forks whole microVM clusters, we copy a live Kubernetes deployment running Cilium and Tetragon into identical copies in under a second each, sharing memory copy-on-write. Every copy inherits the same kernel state, eBPF programs and TracingPolicies. We attack some copies and leave the rest healthy. Diffing process ancestry across copies reveals the shape of the attack, while the healthy copies measure the noise. With five copies per side, every step of the attack stands out and false alarms drop to zero in our experiments, including on a cluster forked after 90 minutes of background work, all of which cancels out. That shape is a blueprint for TracingPolicies. We derive candidate policies from it, install them on fresh forks only, keep those that fire on every attacked copy and stay silent on every healthy one, then enforce them with Sigkill without touching the source. The same check showed why some of our hand-written policies never fired, though the attack did exactly what they watched for.',
    ],
  },
  {
    startsAt: '2027-01-27T11:45:00Z',
    endsAt: '2027-01-27T11:50:00Z',
    duration: 5,
    type: 'lightning',
    title:
      'Did userspace see the same files as the kernel? Catching rootkit directory tampering with eBPF',
    speakers: [
      {
        name: 'Wei-Ting Chiang',
        tagline: 'Undergraduate Computer Science Student at National Sun Yat-sen University(NSYSU)',
        photo: 'wei-ting-chiang',
      },
    ],
    description: [
      "Linux rootkits can hide or modify directory entries by manipulating directory enumeration results. A 2025 Virus Bulletin study and real-world attacks involving LinkPro, SANSAR, PUMAKIT, and Ebury demonstrate the significance of this threat. Existing detection methods have several limitations: hook-based checks cannot directly confirm whether directory entries have been modified and may miss unmonitored hook locations; timing-based detection is sensitive to system load; disk-based comparisons may miss hidden files that remain accessible by their paths; and load-event monitoring cannot detect rootkits installed before monitoring begins. This work uses eBPF to observe the kernel's filldir64, combined with user-space observations of getdents64 and readdir64(), to detect directory-entry hiding and tampering through cross-layer consistency checking. The method uses fingerprints to detect directory-entry discrepancies and an Invertible Bloom Lookup Table (IBLT) to recover the differing entries. It can also detect certain premature directory enumeration termination behaviors. In controlled experiments on Ubuntu 22.04.5 and Ubuntu 26.04.1 LTS, as well as valid tests involving public rootkits such as CARAXES, Singularity, and Medusa, the method successfully detected the tested anomalies without false positives in the normal controls. In separate comparative experiments, the timing-based method produced false positives, while the tested disk-comparison tool failed to detect files hidden from directory listings but still accessible through their full paths. Code and reproducibility materials: https://github.com/NSYSUTim/detecting-rootkit-tampering",
    ],
  },
  {
    startsAt: '2027-01-27T11:50:00Z',
    endsAt: '2027-01-27T12:10:00Z',
    duration: 20,
    type: 'session',
    title: 'Shrinking the attack surface of eBPF code',
    speakers: [
      {
        name: 'Gabriel Parmer',
        tagline: 'Bitbison, CTO',
        photo: 'gabriel-parmer',
      },
    ],
    description: [
      "eBPF has completely changed what is possible for runtime detection technologies. It is used as the core observability source for the runtime agents that must reliably monitor potentially malicious behaviors on the system. The agent itself is often the target of attack, as are the bpf hooks themselves. While many systems have been designed to handle these threats, a more surreptitious, threat is to attack the ability of the eBPF code itself to properly observe security-sensitive events. This talk will dive into a number of attacks on some of the core abstractions that eBPF must use. These include DoS attacks on ring buffers, concurrency attacks on scratch buffers, and hashmap capacity attacks. Each of these can enable missing key events that can hide attacker actions. They are straightforward attacks to mount, and many security agents are fundamentally exposed to them. Finally, we'll discuss a key set of techniques to shrink this eBPF attack surface. These include means to minimise the impact of DoSes by focusing on time and space optimizations, and using necessary (but uncommon) APIs to constrain concurrency. A key side-quest is understanding how to make each of these work well with the eBPF verifier. While defending agents from attackers is a well-studied topic, we hope this talk provides useful context on how to shrink the attack surface of our system's eBPF code itself!",
    ],
  },
  {
    startsAt: '2027-01-27T12:10:00Z',
    endsAt: '2027-01-27T12:15:00Z',
    duration: 5,
    type: 'lightning',
    title: 'What eBPF sees when your AI agent goes rogue',
    speakers: [
      {
        name: 'Kaan Yagci',
        tagline: 'Security & Platform Engineer, Docker Captain',
        photo: 'kaan-yagci',
      },
    ],
    description: [
      "AI coding agents run arbitrary commands with real credentials, and most of us contain them in a container. In this talk we prompt-inject an agent and watch its behavior through eBPF: the file reads, the process spawns and the outbound connections as it hunts for secrets and tries to send them out. Then we run the same attack inside a microVM sandbox (Docker Sandboxes) with an egress allowlist and compare what's blocked, what's still visible, and where eBPF runtime enforcement on the host still earns its place. You'll leave with the signals that actually flag a compromised agent and a clear view of when to detect with eBPF and when to isolate with a VM.",
    ],
  },
  {
    startsAt: '2027-01-27T12:15:00Z',
    endsAt: '2027-01-27T12:35:00Z',
    duration: 20,
    type: 'keynote',
    title: 'Keynote',
    isHidden: true,
  },
  {
    startsAt: '2027-01-27T12:35:00Z',
    endsAt: '2027-01-27T12:55:00Z',
    duration: 20,
    type: 'keynote',
    title: 'Keynote',
    isHidden: true,
  },
  {
    startsAt: '2027-01-27T12:55:00Z',
    endsAt: '2027-01-27T13:00:00Z',
    duration: 5,
    type: 'closing',
    title: 'Closing remarks',
  },
];

export default agenda;
