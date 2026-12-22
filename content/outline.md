# Post-quantum TLS - content file

| Field | Value |
|---|---|
| Event | Internal training (to confirm) |
| Audience | Technical colleagues |
| Talk duration | 60-70 min (2026-12-21) |
| Slide count | 52 |
| Accepted outline round | visual 1 for content, order and holds; look A was set aside for a neutral look (2026-12-22); the layout system is the current visual design |

## Discovery

### Source

Training meeting note (2026-12-21): the four classical algorithms (RSA, ECDSA/EdDSA, ECDH/ECDHE, DH/DHE); man in the middle if the private key leaks; TLS 1.3 vs 1.2 handshake; defending strategy (key exchange more urgent; signing; harvest now decrypt later); one method with different curves gives X25519, P-384; post-quantum algorithms: belief they are safe is not proof, ML-KEM (FIPS 203), hybrid X25519 + ML-KEM, post-quantum signatures, which browsers use PQ key exchange.

Supplement (same meeting, 2026-12-21): AWS ALB and NLB - post-quantum is opt-in per listener, may later be applied by AWS automatically, some ALB/NLB setups are forced to TLS 1.2; server Ubuntu 22.04; post-quantum solutions exist today only for key exchange, not for signing; no public CA issues post-quantum certificates; client and server must both support it - Android 17 not supported, Android 18 in beta, iOS 26 and later supported, Flutter (Dart) supported.

### Intake

Answered 2026-12-21: slides and script in English; 60-70 minutes; technical colleagues; the one change: understand the principles, no action required; no demo; presenter stories: none given. Tone: serious, academic.

### Research method

Method (2026-12-21): the meeting note is a checklist, not the frame. The structure below follows the subject's own logic (what public-key crypto does, why quantum breaks it, what replaces it, how it is standardized, where it is deployed). Each point of the note is covered or corrected somewhere in it.

### Verified facts (fetched 2026-12-21)

| Fact | Source |
|---|---|
| ML-KEM (FIPS 203) published 13 August 2024; security rests on Module Learning with Errors; parameter sets ML-KEM-512, 768, 1024 | [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final#:~:text=Date%20Published%3A%20August%2013%2C%202024) |
| NIST: ML-KEM "is believed to be secure" even against quantum adversaries | [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final#:~:text=is%20believed%20to%20be%20secure) |
| Harvest now, decrypt later threatens key exchange; authentication has no equivalent, so it is less urgent | [Chrome security blog](https://blog.google/chromium/advancing-our-amazing-bet-on-asymmetric/#:~:text=migrating%20authentication%20is%20less%20urgent%20than%20key%20exchange) |
| ML-KEM sends about 1 KB per peer vs 32 bytes for X25519; ClientHello splits into two packets, +4% median handshake latency on desktop Chrome | [Chrome security blog](https://blog.google/chromium/advancing-our-amazing-bet-on-asymmetric/#:~:text=4%25%20median%20latency%20increase) |
| ML-DSA keys and signatures are about 40x ECDSA; a naive swap adds about 14 KB to a handshake | [Chrome security blog](https://blog.google/chromium/advancing-our-amazing-bet-on-asymmetric/#:~:text=would%20add%20~14KB%20to%20the%20TLS%20handshake) |
| Hybrid key agreement on by default: Chrome 131+, Edge 131+, Firefox 132+ desktop and 145+ Android, Safari 26+ | [Cloudflare PQC support](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/#:~:text=Default%20in%20Chrome%20131%2B) |
| iOS 26, macOS Tahoe 26 advertise X25519MLKEM768 system-wide; some legacy servers fail on the larger ClientHello | [Apple support 122756](https://support.apple.com/en-us/122756#:~:text=fail%20to%20connect%20to%20some%20legacy%20servers) |
| Chrome does not plan to add X.509 post-quantum certificates to its root store; it pursues Merkle Tree Certificates | [Cloudflare PQC support](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/#:~:text=Chrome%20is%20not%20planning%20to%20add%20standard%20X.509%20post%2Dquantum%20certificates) |
| ALB: policies with PQ in the name offer X25519MLKEM768, SecP256r1MLKEM768, SecP384r1MLKEM1024; TLS 1.3 only, TLS 1.2 clients get a classical group | [ELB docs](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html#:~:text=Hybrid%20post%2Dquantum%20key%20exchange%20is%20available%20on%20TLS%201.3%20connections%20only) |
| ALB default policy: console uses ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09; CLI, CloudFormation, CDK use ELBSecurityPolicy-2016-08 (classical) | [ELB docs](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html#:~:text=Other%20methods%20(for%20example%2C%20the%20AWS%20CLI) |
| OpenSSL 3.5.0 (8 April 2025) adds ML-KEM, ML-DSA, SLH-DSA and defaults to the X25519MLKEM768 key share | [OpenSSL 3.5 notes](https://openssl-library.org/news/openssl-3.5-notes/#:~:text=Support%20for%20PQC%20algorithms) |
| Ubuntu 22.04 ships OpenSSL 3.0.2, 24.04 ships 3.0.13; 3.5.x arrives in a later release | [Launchpad openssl](https://launchpad.net/ubuntu/+source/openssl#:~:text=The%20Jammy%20Jellyfish) |
| Shor (1994): factoring and discrete logarithms take a number of steps polynomial in the input size on a quantum computer | [Shor, arXiv quant-ph/9508027](https://arxiv.org/abs/quant-ph/9508027#:~:text=These%20algorithms%20take%20a%20number%20of%20steps%20polynomial%20in%20the%20input%20size) |
| Grover: a quantum computer searches a key space in quadratically fewer steps, but NIST expects little or no practical advantage against AES (parallelism limits the speedup) | [NIST PQC FAQ](https://csrc.nist.gov/projects/post-quantum-cryptography/faqs#:~:text=allows%20a%20quantum%20computer%20to%20perform%20a%20brute%20force%20key%20search%20using%20quadratically%20fewer%20steps) |
| Gidney (May 2025): a 2048-bit RSA integer could be factored in less than a week with less than a million noisy qubits (2019 estimate: 20 million qubits, eight hours) | [Gidney, arXiv 2505.15917](https://arxiv.org/abs/2505.15917#:~:text=factored%20in%20less%20than%20a%20week%20by%20a%20quantum%20computer%20with%20less%20than%20a%20million%20noisy%20qubits) |
| NIST IR 8547 (Transition to Post-Quantum Cryptography Standards) now exists as a final report, published October 2026 (the 2024 draft is withdrawn) | [NIST IR 8547 final](https://csrc.nist.gov/pubs/ir/8547/final#:~:text=Date%20Published%3A%20October%202026) |
| SIKE (an SIDH instantiation) was broken in 2022: the Castryck-Decru attack recovers SIKEp434 keys in about ten minutes on a single core (the paper says single core, not laptop) | [ePrint 2022/975](https://eprint.iacr.org/2022/975#:~:text=in%20about%20ten%20minutes%20on%20a%20single%20core) |
| NLB matches ALB: policies with PQ in the name offer X25519MLKEM768, SecP256r1MLKEM768, SecP384r1MLKEM1024; same defaults (console ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09, CLI/CloudFormation/CDK ELBSecurityPolicy-2016-08) | [NLB docs](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/describe-ssl-policies.html#:~:text=The%20hybrid%20post%2Dquantum%20policies%20support%20SecP256r1MLKEM768) |
| Android 17 (March 2026) added ML-DSA to Verified Boot, Keystore and Play App Signing; PQC TLS upgrades are described as work in progress ("Android is adding"), so Android 17 does not ship PQ key exchange in its TLS stack | [Google blog: Post-quantum security on Android](https://blog.google/security/post-quantum-security-on-android/#:~:text=Android%20is%20adding%20Merkle%20Tree%20Certificates) |
| dart:io (Flutter/Dart TLS) never negotiates a post-quantum key exchange: BoringSSL default groups are X25519, SECP256R1, SECP384R1; "Not yet implemented in any channel" (Dart stable 3.12.2); only native-engine HTTP clients (cronet_http, cupertino_http) get PQ TLS | [dart-lang/sdk issue 63670](https://github.com/dart-lang/sdk/issues/63670#:~:text=secure%20networking%20never%20negotiates%20a%20post) |
| TLS 1.3 client sends its Diffie-Hellman key shares in the ClientHello (key_share extension), and RFC 8446 calls the standard handshake the 1-RTT handshake | [RFC 8446](https://datatracker.ietf.org/doc/html/rfc8446#:~:text=In%20the%20Key%20Exchange%20phase%2C%20the%20client%20sends%20the%20ClientHello) |
| NIST IR 8547 final (October 2026), PDF page 20 (printed page 13): "NIST will deprecate quantum-vulnerable public-key cryptography after 2030 and disallow its use under NIST standards and guidelines after 2035"; the 2030-2035 window is for lower-risk systems, while federal high value assets must adopt PQC for key establishment by 31 December 2030 and signatures by 31 December 2031 (EO 14412, OMB M-26-15). Text read from the PDF with pypdf; the fragment could not be verified for a PDF, so cite page and quote | [NIST IR 8547 final (csrc page; PDF nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf)](https://csrc.nist.gov/pubs/ir/8547/final#:~:text=Date%20Published%3A%20October%202026) |
| TLS 1.2 full handshake takes 2 round trips: RFC 5246 shows only the message flow, so 2-RTT is derived by counting flights: ClientHello -> (ServerHello ... ServerHelloDone) is round trip 1; (Certificate, ClientKeyExchange, ChangeCipherSpec, Finished) -> (ChangeCipherSpec, Finished) is round trip 2, and application data follows. RFC 5246 never states "2-RTT" | [RFC 5246 Figure 1](https://datatracker.ietf.org/doc/html/rfc5246#:~:text=Message%20flow%20for%20a%20full%20handshake) |
| RSA-2048 signature is 256 bytes: an RSASSA-PKCS1-v1_5 or RSASSA-PSS signature is an octet string of length k, the length in octets of the RSA modulus n; a 2048-bit modulus gives k = 2048 / 8 = 256 (derived by that division) | [RFC 8017 section 8.2.1](https://datatracker.ietf.org/doc/html/rfc8017#section-8.2.1) (PKCS1-v1_5; section 8.1.1 for PSS gives the same length); text read from rfc-editor.org |
| Finite-field DHE with ffdhe2048 sends a 256-byte key share: the group modulus p is 2048 bits (RFC 7919 Appendix A.1, group value 256), and a TLS 1.3 key_exchange value is the public value Y = g^X mod p "padded to the left with zeros to the size of p in bytes", so every public key has the same length, 2048 / 8 = 256 bytes (derived by that division) | [RFC 7919 Appendix A.1](https://datatracker.ietf.org/doc/html/rfc7919#appendix-A.1); [RFC 8446 section 4.2.8.1](https://datatracker.ietf.org/doc/html/rfc8446#section-4.2.8.1); text read from rfc-editor.org |
| ECDSA P-256 signature, printed as "derived" (no RFC states the byte count): the signature is two integers r and s, ASN.1 encoded as Ecdsa-Sig-Value SEQUENCE { r INTEGER, s INTEGER } (RFC 3279 section 2.2.3; RFC 8446 section 4.2.3 says TLS carries it as a DER-encoded ECDSA-Sig-Value), and the P-256 group order q has qlen = 256 bits (RFC 6979 Appendix A.2.5), so r and s are each up to 32 bytes. Raw r and s: 2 x 32 = 64 B. DER: SEQUENCE header 2 B + (INTEGER header 2 B + 32 B) x 2 = 70 B, plus 1 B for each integer whose top bit is set (a 0x00 sign byte), so 70 to 72 B, and a rare shorter value when r or s has a leading zero byte | [RFC 3279 section 2.2.3](https://datatracker.ietf.org/doc/html/rfc3279#section-2.2.3); [RFC 8446 section 4.2.3](https://datatracker.ietf.org/doc/html/rfc8446#section-4.2.3); [RFC 6979 Appendix A.2.5](https://datatracker.ietf.org/doc/html/rfc6979#appendix-A.2.5) |

### Still unverified

[UNVERIFIED: Android 18 beta supports PQ key exchange - searched (twice) Google's Android PQ blog, developer.android.com security pages and cryptography page (no ML-KEM or X25519MLKEM768 mention), Android Developers Blog search, OkHttp issue 9497 (says Conscrypt has no PQC "as of Android 17 Beta 4"), web search for Conscrypt and AOSP notes; only press teardowns (Android Authority, 14 Dec 2026, firmware code in Beta 1; syndicated by TechRepublic, Dataconomy) claim it, and no Android documentation states it, so it stays out of the facts]
### Corrections to the note

| In the note | Correction |
|---|---|
| Harvest now, decrypt later listed under signing | It threatens key exchange; authentication has no such attack (Chrome blog) |
| X25519 and P-384 from "different polynomials" | They are ECDH on two elliptic curves; polynomials belong to ML-KEM (module lattices over polynomial rings) |
| 4 steps in TLS 1.3, 3 in 1.2 | Measured in round trips: 1 vs 2 |
| PQ safety is "only a belief" | NIST's own words are "believed to be secure"; RSA also rests on an assumption; hybrid hedges both |
| Signing "has no solution yet" | ML-DSA and SLH-DSA are standardized; the gap is WebPKI deployment and size |
| ALB/NLB PQ is opt-in | Console default is already a PQ policy; CLI/IaC default is classical |
| Ubuntu 22.4 | Ubuntu 22.04, OpenSSL 3.0.2: the TLS library is the limit |
| Flutter (Dart) supported | Dart's dart:io does not negotiate hybrid groups in any channel (dart-lang/sdk issue 63670); only native-engine HTTP clients (cronet_http, cupertino_http) get PQ TLS |
| SIKE broken on a laptop | The paper reports SIKEp434 broken in about ten minutes on a single core |

## Angle

Chosen (2026-12-21): **5 - Principles first, academic.** Serious tone, the one change is understanding. Decision after round 1: go deeper in every part.

| Rejected | Reason |
|---|---|
| 1 - Record today, read tomorrow | Story-driven tone; the brief asks for an academic one |
| 2 - Myth and correction | Quiz framing too light; corrections live inside angle 5 |
| 3 - Migration roadmap | Goal is understanding, not action |
| 4 - Merge of 1 and 3 | Same reasons |

## Key messages

Quantum computers break the public-key half of TLS, not the symmetric half; key exchange is urgent and already solved by hybrid ML-KEM; authentication is standardized but blocked by size and the WebPKI.

- Shor breaks factoring and discrete log; Grover only weakens symmetric keys.
- ML-KEM rests on Module-LWE, a different and believed-hard problem; hybrids hedge the belief.
- Clients are mostly ready, AWS defaults depend on how the listener was made, server libraries and certificates lag.

## Audience rules

| Term | First use |
|---|---|
| KEM | Key encapsulation mechanism: one side wraps a secret to the other's public key |
| HNDL | Harvest now, decrypt later |
| Lattice | A regular grid of points in many dimensions |
| LWE | Learning with errors: linear equations made hard by small noise |
| CRQC | Cryptographically relevant quantum computer |
| RTT | Round trip |
| WebPKI | The public certificate system browsers trust |

## Word outline

| Slide | Beat | Title | Points | Evidence | Time |
|---|---|---|---|---|---|
| 1 | Hook | A large enough quantum computer breaks every public-key algorithm TLS uses today | RSA, DH, ECC fall; AES does not | Shor; NIST | 1.5 |
| 2 | Scope | The talk moves from the mathematics of TLS to what is deployed today | Five parts | Agenda | 1 |
| 3 | Foundations | Public-key cryptography solves the two problems symmetric keys cannot: agreeing a key and proving identity | Key exchange; signatures | Handshake sketch | 2 |
| 4 | Foundations | RSA is secure only while factoring a product of two large primes stays hard | Encrypt, sign, key transport | RSA equation | 2 |
| 5 | Foundations | Diffie-Hellman lets two strangers agree a secret in public, protected by the discrete logarithm | Colour-mixing intuition | DH diagram | 2 |
| 6 | Foundations | Elliptic curves give the same hardness with far smaller keys | 256-bit ECC vs 3072-bit RSA | NIST SP 800-57 | 2 |
| 7 | Foundations | X25519 and P-384 are one algorithm, ECDH, on two different curves | Curve choice, not new math | RFC 7748 | 1.5 |
| 8 | Foundations | ECDSA and EdDSA sign with the same curve hardness that ECDH uses to agree keys | One problem, two jobs | Table of four families | 1.5 |
| 9 | Foundations | Ephemeral keys give forward secrecy: a stolen long-term key cannot open past sessions | The E in ECDHE | Timeline | 2 |
| 10 | Foundations | TLS 1.2 takes two round trips and still allows RSA key transport without forward secrecy | Cipher suite picks key exchange | Handshake diagram | 2 |
| 11 | Foundations | TLS 1.3 sends the key share in its first message and finishes in one round trip | Only ephemeral (EC)DHE | RFC 8446 | 2 |
| 12 | Foundations | The certificate signature is the server's whole proof of identity, so its private key is the target | MITM with a stolen key | Attack diagram | 2 |
| 13 | Threat | Quantum computers do not speed up everything, only problems with hidden periodic structure | Not a faster CPU | Complexity sketch | 2 |
| 14 | Threat | Shor's algorithm finds that period, which breaks factoring and discrete logs at once | RSA, DH, ECDH, ECDSA, EdDSA | Shor 1994 | 2 |
| 15 | Threat | Grover gives only a square-root speedup, so AES-256 and SHA-384 remain safe | Double key length | NIST FAQ | 1.5 |
| 16 | Threat | No cryptographically relevant quantum computer exists, but the estimated qubit count keeps falling | From millions to under one million | Gidney 2025 | 2 |
| 17 | Threat | Traffic recorded today can be decrypted once one exists, so key exchange is urgent now | Harvest now, decrypt later | Chrome blog | 2 |
| 18 | Threat | A recorded handshake cannot be impersonated after the fact, so authentication can follow later | No HNDL for signatures | Chrome blog | 1.5 |
| 19 | Threat | NIST plans to retire quantum-vulnerable public-key algorithms within a decade | 2030 deprecate, 2035 disallow | NIST IR 8547 | 1.5 |
| 20 | New math | A lattice is a grid in hundreds of dimensions where finding the shortest vector is hard even for quantum computers | Shortest vector problem | Lattice figure | 2 |
| 21 | New math | Learning with errors hides a secret by adding small noise to easy linear equations | Noise makes it hard | Worked toy example | 2.5 |
| 22 | New math | Module-LWE works over polynomial rings, which is where polynomials actually enter post-quantum crypto | Compact keys; corrects the note | FIPS 203 | 2 |
| 23 | New math | A KEM is not Diffie-Hellman: one side encapsulates a secret to the other's public key | Encaps, decaps | KEM diagram | 1.5 |
| 24 | New math | Post-quantum security is a belief backed by analysis, and SIKE's 2022 break shows why that matters | NIST: "believed to be secure" | FIPS 203; SIKE | 2 |
| 25 | Standards | NIST standardized ML-KEM for key exchange and ML-DSA and SLH-DSA for signatures in August 2024 | FIPS 203, 204, 205 | NIST | 1.5 |
| 26 | Standards | ML-KEM costs bandwidth, not computation: about 1 KB per peer against 32 bytes | +4% median handshake latency | Chrome blog | 2 |
| 27 | Standards | Post-quantum signatures are about 40 times larger and would add about 14 KB to every handshake | Why authentication lags | Chrome blog | 2 |
| 28 | Standards | Hybrid X25519MLKEM768 combines both secrets and stays safe while either half holds | Hedge against both failures | IETF draft | 2 |
| 29 | Deployment | A post-quantum handshake happens only when the client offers it and the server selects it | Fallback to classical | Negotiation diagram | 1.5 |
| 30 | Deployment | Every major browser already offers hybrid key exchange by default | Chrome, Edge 131; Firefox 132; Safari 26 | Cloudflare list | 2 |
| 31 | Deployment | Apple turned it on system-wide in iOS 26, and large ClientHellos break some legacy servers | Middlebox bugs | Apple 122756 | 1.5 |
| 32 | Deployment | On an ALB the default depends on the tool: the console picks a PQ policy, the CLI and IaC do not | TLS 1.3 only; TLS 1.2 stays classical | ELB docs | 2.5 |
| 33 | Deployment | A server's TLS library decides its readiness: OpenSSL 3.5 has ML-KEM, Ubuntu 22.04 and 24.04 ship 3.0 | Library, not OS | OpenSSL; Launchpad | 2 |
| 34 | Deployment | Public certificates stay classical: no root store accepts post-quantum certificates yet | Chrome bets on Merkle Tree Certificates | Cloudflare list | 2 |
| 35 | Close | Key exchange is solved and shipping; authentication is the open problem of the next decade | Solved, partial, open board | Keynote board | 2 |

Total about 66 minutes.

## Visual outline

Status: **accepted**: 51 slides and 67 minutes in the first visual outline (look A Journal plate); Storyboard round 1 split slide 39 in two, so the deck is 52 slides. **Total: 52 slides** (35 in the accepted word outline, 17 added by splitting or by new depth; none merged). Time budget 67 minutes (inside 60-70). Slides are numbered in the new order; the column "From" gives the word-outline slide (W#) a slide carries, or what a new slide was split from. Titles of carried slides stay as in the word outline; the table gives a short name and the claim. Slides W27 (post-quantum signature size) and W28 (hybrid) swap order so the hybrid key exchange closes the key-exchange half of the Standards part before the signing half opens.

### Directions applied

| Direction | How this outline meets it |
|---|---|
| Do not merge; slide count open | 17 slides added, 0 merged; each split states its parent and reason (table "Added and split slides") |
| Mechanisms get a 3D isometric illustration | 23 slides carry an iso scene (register "Isometric scenes"), built with `scripts/iso-kit.mjs`; flat diagrams only where the claim is not spatial |
| Academic slides and lists are tables | 17 table slides, columns stated per slide and in the register "Comparison tables" |
| Key exchange and signing get depth and weight | Key exchange: slides 9, 10, 15, 16, 31, 32, 35, 36, 37, 38 (ten slides). Signing: slides 4, 5, 11, 12, 17, 18, 25, 39, 40, 41, 42 (eleven slides). Each half has a classical table, a post-quantum comparison table and a handshake-position slide |
| Claims may take two lines (slides 16, 32, 40, 41, 46, 48; claim text unchanged; in the built deck only 41 and 46 need the second line) | Two claim lines are allowed on those six slides; the generator sets claimLines from the measured wrap |
| Flag the Android 18 [UNVERIFIED] item | Only slide 46 (mobile clients) depends on it, worded "reported", never "stated" |
| Signature (look) directions, no theme | Three offered below with two sample-slide sketches; one recommended |
| 60-70 minutes with section budget | 67 minutes; budget table below |

### Time budget

| Section | Slides | Minutes |
|---|---|---|
| Opening | 1-2 | 2 |
| Foundations (classical TLS) | 3-18 | 19 |
| The quantum threat | 19-26 | 10 |
| New mathematics | 27-33 | 10 |
| Standards and the two cost slides | 34-42 | 13 |
| Deployment today | 43-50 | 10 |
| Close and sources | 51-52 | 3 |
| **Total** | **52** | **67** |

### Signature (look) directions

**Look A, Journal plate: set aside (2026-12-22): too niche, the style must be neutral and professional.** The one shared frame (title, subtitle, one boxed visual) of look A was also set aside as a layout; see "Layout system". The text below is kept as design rationale. The neutral proposal is in the section after Flags ("Look directions - neutral look").

No theme is used; the look comes from this project. Colour carries meaning in every direction: classical algorithms in one hue, post-quantum in another, hybrid as both, the quantum attacker in a third. Fonts are named for the HyperFrames font list and are checked at build.

| Direction | Palette | Type | Motif | Fit |
|---|---|---|---|---|
| **A - Journal plate** (recommended) | Paper `#F6F3EC`, ink `#1B1F2A`, classical `#B3541E` (rust), post-quantum `#0F766E` (teal), hybrid as a rust-teal split, quantum attacker `#5B3FA0` (violet), grid lines `#D9D3C7` | Source Serif 4 for titles and claims, Source Sans 3 for labels, JetBrains Mono for bytes, hex and message names | Numbered figures ("Fig. 14"), hairline plate frames, margin captions; iso scenes in soft flat colour on paper; the claim sits as a one-sentence caption under the plate | Serious and academic, reads on a projector in a lit room, tables look like journal tables |
| B - Lattice night | Midnight `#0B1220`, classical amber `#FF9F1C`, post-quantum cyan `#4CC9F0`, hybrid gradient, attacker magenta `#F72585`, text `#E8ECF4` | Space Grotesk titles, IBM Plex Mono data | A slowly drifting dot lattice behind slides (the lattice of the new mathematics, ambient only on section dividers) | Strong for the iso scenes and the quantum story; dense tables lose contrast on a bright projector |
| C - RFC sheet | Off-white `#EDEDED`, black `#111`, classical `#C2410C`, post-quantum `#1D4ED8`, no gradients | IBM Plex Mono throughout, Plex Sans for prose | Protocol-diagram lines, message boxes, RFC-style section numbers | Faithful to the subject, the least visual; weak for the lattice and quantum slides |

First recommendation: **A - Journal plate**. The word outline is academic; plates, captions and journal-style tables match it, and the rust versus teal pair stays legible on tables where cells are small. Colour rule in A: rust marks a classical algorithm everywhere (RSA, ECDH, ECDSA, EdDSA), teal marks a post-quantum one (ML-KEM, ML-DSA, SLH-DSA), a rust-teal split marks the hybrid, violet marks the quantum computer and Shor.

Sample slide 10 (classical key exchange table), direction A:

```
+--------------------------------------------------------------------------+
| Fig. 10  Classical key exchange in TLS                          [10 / 52]|
|                                                                          |
| Five ways to agree a key, and what each puts on the wire                 |
|                                                                          |
| Algorithm        Hard problem      key_share   Forward secrecy  Quantum  |
| ---------------------------------------------------------------------   |
| X25519 (ECDH)    EC discrete log    32 B        yes             broken  |
| P-256 ECDH       EC discrete log    65 B        yes             broken  |
| P-384 ECDH       EC discrete log    97 B        yes             broken  |
| DHE (ffdhe)      finite-field DL    256 B       yes             broken  |
| RSA transport    factoring          n/a         no (TLS 1.2)    broken  |
|                                                                          |
| Caption: Shor breaks all five rows; the next plate shows how.           |
+--------------------------------------------------------------------------+
 rust text in column 1; the last column fills rust on click 5
```

Sample slide 15 (TLS 1.3 handshake, iso scene), direction A:

```
+--------------------------------------------------------------------------+
| Fig. 15  TLS 1.3: one round trip                                [15 / 52]|
|                                                                          |
|   [laptop]  ==== bridge: ClientHello + key_share ====>  [server]        |
|   client    <=== ServerHello + key_share, Certificate,=== server        |
|   slab           CertificateVerify, Finished              slab           |
|     \_______ application data flows after one round trip _____/         |
|                                                                          |
| Caption: the key share leaves in the first message.                      |
+--------------------------------------------------------------------------+
 packets run client to server on click 1, back on click 2; slab glows teal
 when the key is derived on click 3
```

### Visual types used

| Type | Slides |
|---|---|
| iso scene (23 slides) | 1, 4, 6, 8, 13, 14, 15, 16, 17, 18, 20, 25, 27, 30, 31, 32, 37, 38, 42, 43, 47, 48, 49 |
| table (17 slides) | 5, 9, 10, 11, 12, 21, 26, 29, 34, 35, 39, 40, 41, 44, 46, 50, 52 |
| diagram (5 slides) | 3, 19, 28, 33, 45 |
| chart (4 slides) | 7, 22, 23, 36 |
| text plate or keynote board (3 slides) | 2, 24, 51 |

### Visual outline: Opening (2 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 1 | W1 | A large enough quantum computer breaks every public-key algorithm TLS uses | RSA, DH, ECC fall; AES does not | iso scene "Link world" (client slab, server slab, bridge, locked packet) | Click 1: packet crosses the bridge, padlock closed. Click 2: violet quantum-machine billboard rises beside the bridge, padlock opens on RSA, DH, ECC labels (rust). Click 3: an AES label (teal) stays shut. Ambient: none | Shor 1994; NIST PQC FAQ (Grover) | Open on the broken padlock, say the claim, do not explain yet | 1 |
| 2 | W2 | Agenda | Five parts, from mathematics to deployment | text plate: five numbered rows | Clicks 1-5: one row per part, the current part later highlights on every section opener | Agenda | Say what is not covered (no demo, no action list) | 1 |

### Visual outline: Foundations (19 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 3 | W3 | Two problems symmetric keys cannot solve | Agree a key; prove identity | diagram: two boxes (key exchange, signature) with a symmetric-key box below | Click 1: key-exchange box. Click 2: signature box. Click 3: symmetric box fed by the first | Handshake sketch | Name both jobs; every later slide is one of the two | 1 |
| 4 | W4 | RSA rests on factoring | Multiplying primes is easy, undoing it is hard | iso scene "Trapdoor": two prime blocks on a press slab merge into one large block; reverse arrow blocked (kit `block`) | Click 1: primes enter. Click 2: they merge (forward arrow). Click 3: reverse arrow hits the block marker. Click 4: the key-holder's trapdoor (private key) opens the reverse path | RSA equation | Say "easy forward, hard back" before the trapdoor | 1 |
| 5 | W4 split | RSA does two jobs in TLS | Encrypt a key to the server (transport) and sign (certificate) | table. Columns: Job, What RSA does, Where in TLS, Status in TLS 1.3 | Rows reveal one per click: key transport (TLS 1.2 only, no forward secrecy), signature in CertificateVerify, signature on certificates | RFC 8446; word outline W10 | Split because W4 carried mechanism and roles at once; the roles set up slides 10 and 12 | 1 |
| 6 | W5 | Diffie-Hellman agrees a secret in public | The eavesdropper sees the mixture, not the secret | iso scene "Paint": two slabs with colour jars, a shared public jar on the bridge | Click 1: shared base colour on the bridge. Click 2: each side mixes a private colour, jars cross the bridge. Click 3: each mixes again, same final colour on both slabs; eavesdropper billboard holds the wrong colour | DH diagram | The colour is an intuition; the real operation is exponentiation | 1 |
| 7 | W6 | Elliptic curves give the same hardness with smaller keys | 256-bit ECC is about as hard as 3072-bit RSA | chart: two bars of key size, with the NIST SP 800-57 security-level table beneath | Click 1: RSA bar. Click 2: ECC bar. Click 3: ratio label | NIST SP 800-57 | One number: size ratio | 1 |
| 8 | W7 split | Scalar multiplication is one-way on a curve | ECDH is DH with point multiplication | iso scene "Curve walk": a grid slab with points hopping along the curve, the hop count hidden | Click 1: start point G. Click 2: client hops a times (private a). Click 3: server hops b times. Click 4: both land on the same point abG. Ambient: none | RFC 7748 | Split from W7 because W7 had curves and algorithm choice together; this is the mechanism | 1 |
| 9 | W7 split | X25519, P-256 and P-384 are one algorithm, ECDH, on three curves | A curve choice, not new mathematics | table. Columns: Name, Curve, Field size, Standard, key_share bytes | Row per click: X25519 (RFC 7748, 32 B), P-256, P-384 (65 B, 97 B from the draft) | RFC 7748; IETF draft ecdhe-mlkem (see New facts) | Correct the note: curves, not polynomials | 1 |
| 10 | new | Classical key exchange in TLS | Five ways to agree a key; every one falls to Shor | table (sample above), five rows. Columns: Algorithm, Hard problem, key_share bytes, Forward secrecy, Quantum | Row per click (X25519, P-256, P-384, finite-field DHE, RSA transport); last column turns rust on click 5 | RFC 8446; draft ecdhe-mlkem; RFC 7919 A.1 and RFC 8446 4.2.8.1 (finite-field DHE 256 B, in Verified facts) | The key-exchange half starts here; compare with slide 35 | 1.5 |
| 11 | W8 | ECDSA and EdDSA sign with the curve ECDH uses | One problem, two jobs | table. Columns: Family, Hard problem, Used for, Signature size | Rows: RSA, ECDSA, EdDSA, DH/ECDH (key exchange only) one per click | Table of four families; RFC 8032 (Ed25519 64 B) | Leads to slide 12 | 1 |
| 12 | new | Classical signatures in TLS | Three signing families and their sizes | table. Columns: Algorithm, Public key, Signature, Where it appears (CertificateVerify, certificate chain), Quantum | Row per click: RSA-2048 (signature 256 B), ECDSA P-256 (signature "derived": 64 B raw, 70-72 B DER), Ed25519 (32 B, 64 B); last column fills rust | RFC 8032; RFC 8446 section 4.4.3 | Signing half starts here; compare with slide 39 | 1.5 |
| 13 | W9 | Ephemeral keys give forward secrecy | A stolen long-term key cannot open past sessions | iso scene "Key shelf": a shelf slab of per-session keys that are shredded, a long-term key billboard apart from them | Click 1: three sessions, each with its own key. Click 2: the long-term key is stolen (rust flash). Click 3: the session keys do not open; shredded keys stay grey | Timeline | The E in ECDHE | 1 |
| 14 | W10 | TLS 1.2: two round trips, RSA transport allowed | Cipher suite picks the key exchange | iso "Link world", flights as packet groups | Click 1: round trip 1 (ClientHello out, ServerHello to ServerHelloDone back). Click 2: round trip 2 (ClientKeyExchange, Finished out, Finished back). Click 3: RSA branch glows rust: no forward secrecy. Ambient: dashes flow along the bridge | RFC 5246 Figure 1; derived 2-RTT in Verified facts | Count flights aloud | 1.5 |
| 15 | W11 | TLS 1.3: key share in the first message, one round trip | Only ephemeral (EC)DHE | iso "Link world" (sample above) | Click 1: ClientHello with key_share crosses (key_share chip). Click 2: ServerHello with key_share back, handshake keys derived (slab glows rust: the exchange is classical X25519). Click 3: encrypted Certificate, CertificateVerify, Finished back. Ambient: dashes flow | RFC 8446 | Same bridge as slide 14, so the audience sees one round trip removed | 1.5 |
| 16 | new | Where each algorithm sits in the TLS 1.3 handshake | Key exchange lives in key_share; signing lives in the certificate chain and CertificateVerify | iso "Link world" with two colour lanes above the bridge | Click 1: lane 1 (key exchange): key_share in ClientHello and ServerHello is highlighted, the rest dim. Click 2: lane 2 (signing): Certificate chain and CertificateVerify highlight, Finished stays dim. Click 3: both lanes on, PQ swap chips pop on the two spots | RFC 8446 section 4.4.3 "explicit proof that an endpoint possesses the private key" | Split from W11 (the handshake) so both halves are located in it | 1.5 |
| 17 | W12 split | A certificate chain is a chain of signatures | Each link is a signature by the issuer's key | iso scene "Chain": root, intermediate and leaf slabs stacked, signature-seal billboards between them, and the server's CertificateVerify seal at the base | Click 1: leaf certificate. Click 2: intermediate seal verifies leaf. Click 3: root (in the trust store) seals the intermediate. Click 4: CertificateVerify proves the key. Ambient: none | RFC 8446 | Split from W12 because W12 mixed "chain" and "stolen key"; sets up the size cost on slides 39 and 42 | 1 |
| 18 | W12 | The certificate signature is the whole proof of identity | A stolen private key lets an attacker impersonate the server | iso "Link world" with an attacker slab on the bridge | Click 1: normal path. Click 2: attacker slab with the stolen key billboard (rust). Click 3: client accepts it, packets pass through the attacker | Attack diagram | The target is the private key | 1.5 |

### Visual outline: The quantum threat (10 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 19 | W13 | Quantum computers speed up only some problems | Those with hidden periodic structure | diagram: two panels, "no structure" (random bars) and "periodic" (repeating bars) | Click 1: random panel, no speedup mark. Click 2: periodic panel, period marked | Complexity sketch | Not a faster CPU | 1 |
| 20 | W14 | Shor finds the period | Factoring and discrete logs fall at once | iso scene "Period finder": a row of equal slabs repeating every r positions, violet machine billboard reads it | Click 1: the row of values. Click 2: machine reads the period r. Click 3: r becomes the factor (RSA) and the exponent (DH, ECDH). Camera zooms on the repeating pattern in click 2 | Shor 1994 | Say the claim once; slide 21 does the table | 1.5 |
| 21 | W14 split | What Shor breaks in TLS | Every classical algorithm of slides 10 and 12 | table. Columns: Algorithm, Job, Hard problem, Broken by Shor, Replacement | Rows: RSA, ECDH, ECDSA, EdDSA, DH; the Replacement column fills teal on the last click | Shor 1994; NIST IR 8547 | Split from W14 so the key-exchange and signing algorithms are mapped one by one | 1 |
| 22 | W15 | Grover gives only a square-root speedup | AES-256 and SHA-384 stay safe | chart: key-space bar halved (log scale) with the parallelism note | Click 1: classical bar. Click 2: Grover bar. Click 3: AES-256 label stays teal | NIST PQC FAQ | NIST expects little advantage in practice | 1 |
| 23 | W16 | Qubit estimate keeps falling | From 20 million (2019) to under one million (2025) | chart: step figure, two points that morph into one (the 2019 bar shrinks into the 2025 bar) | Click 1: 2019 bar (20 million, 8 hours). Click 2: it morphs into the 2025 bar (under 1 million, under a week) | Gidney 2025 | No such machine exists today | 1.5 |
| 24 | W17 | Harvest now, decrypt later | Recorded key exchanges are urgent now | text plate: one timeline with three marks, then the claim | Click 1: record today. Click 2: store. Click 3: decrypt later. Ambient: none | Chrome blog | Bridge to the signature slide; key exchange first | 1.5 |
| 25 | W18 | No harvest now for signatures | A recorded handshake cannot be impersonated later | iso "Link world", the recorded packet ghost beside a live attacker | Click 1: recorded handshake in a vault. Click 2: years later an attacker holds only the recording and no key. Click 3: authentication can follow later | Chrome blog | Correct the note: HNDL is a key-exchange threat | 1 |
| 26 | W19 | NIST plans to retire classical public-key algorithms | 2030 deprecate, 2035 disallow | table. Columns: Date, Action, Scope | Row per click: after 2030 deprecate; after 2035 disallow; high value assets: key establishment 31 Dec 2030, signatures 31 Dec 2031 | NIST IR 8547 final, PDF page 20 | The note says October 2026, a final report | 1.5 |

### Visual outline: New mathematics (10 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 27 | W20 | A lattice is a grid in hundreds of dimensions | Shortest vector is hard, even quantum | iso scene "Lattice": a tilted slab with a point grid, two basis bridges, the shortest vector marked | Click 1: grid appears. Click 2: basis vectors. Click 3: a good basis finds the short vector; bad basis winds around. Camera pushes in on the grid | Lattice figure | Two dimensions are an analogy, real lattices have hundreds | 1.5 |
| 28 | W21 | Learning with errors | Small noise hides a secret in easy linear equations | diagram: three equations s*a = b, then noise e added | Click 1: exact equations, solvable. Click 2: noise added. Click 3: the secret is hidden | FIPS 203 | Without noise, Gaussian elimination solves it; the note names the noise e only on beat 2 | 1.5 |
| 29 | W21 split | A toy LWE example | The same equations solve with no noise and fail with noise | table labelled "toy example". Columns: Equation, Without noise, With noise | Rows: three equations with tiny numbers, solved on click 1; noisy on click 2 | Worked toy example | Split from W21 (2.5 min) so the toy example stands alone | 1.5 |
| 30 | W22 | Module-LWE works on polynomial rings | Polynomials enter here; compact keys | iso scene "Ring matrix": a matrix of polynomial block-stacks, each coefficient a block height | Click 1: one polynomial as a row of blocks. Click 2: matrix of polynomials. Click 3: the public key = matrix times secret plus noise | FIPS 203 | Correct the note: polynomials belong to ML-KEM, not to X25519 or P-384 | 1.5 |
| 31 | W23 | A KEM is not Diffie-Hellman | One side encapsulates a secret to the other's public key (in TLS the client publishes the key and the server encapsulates) | iso scene "Lockbox": client slab holds a lockbox (public key), server slab drops a secret in and returns the box | Click 1: client publishes the open lockbox. Click 2: server puts a secret in and locks it (ciphertext). Click 3: client opens it with the private key. Camera on the lockbox | KEM diagram | Not a two-way mix, one-way wrap | 1.5 |
| 32 | W23 split | ML-KEM: KeyGen, Encaps, Decaps and their sizes | Three operations; 1184-byte encapsulation key, 1088-byte ciphertext | iso "Lockbox" with three stations and byte counters | Click 1: KeyGen station, client (1184 B). Click 2: Encaps station, server (1088 B). Click 3: Decaps station, client. Ambient: counters tick on the bridge | IETF draft ecdhe-mlkem; FIPS 203 | Split from W23 so the three operations carry their sizes | 1.5 |
| 33 | W24 | Post-quantum security is a belief | NIST: "believed to be secure"; SIKE broke in 2022 | diagram: two columns, ML-KEM (believed) and SIKE (broken in about ten minutes on a single core) | Click 1: ML-KEM column. Click 2: SIKE column with the break mark. Click 3: hybrid hedge pointer to slide 38 | FIPS 203; ePrint 2022/975 | RSA also rests on an assumption | 1 |

### Visual outline: Standards and the two cost slides (13 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 34 | W25 | NIST standardized three algorithms in August 2024 | ML-KEM for key exchange; ML-DSA and SLH-DSA for signing | table. Columns: FIPS, Algorithm, Job, Hard problem | Rows: 203 ML-KEM, 204 ML-DSA, 205 SLH-DSA, one per click | NIST FIPS 203, 204 (13 Aug 2024), 205 | The key-exchange and signing algorithm lists start here | 1 |
| 35 | new | Key exchange: classical against post-quantum | Same job, a share about 38 times larger (1216 B against 32 B) | table. Columns: Algorithm, Type, Client key_share, Server key_share, Quantum | Rows: X25519 (32 B), P-256 (65 B), ML-KEM-768 (1184 / 1088 B), X25519MLKEM768 (1216 / 1120 B), SecP256r1MLKEM768 (1249 / 1153 B), SecP384r1MLKEM1024 (1665 B client). Row per click; teal/rust fill by type | IETF draft ecdhe-mlkem (sizes); ALB docs (group names) | Where they sit: key_share in ClientHello and ServerHello (slide 16) | 2 |
| 36 | W26 | ML-KEM costs bandwidth, not computation | About 1 KB per peer against 32 bytes; +4% median handshake latency | chart: bar 32 B against about 1 KB, then the latency figure | Click 1: X25519 bar. Click 2: ML-KEM bar. Click 3: +4% median latency | Chrome blog | The cost is size | 2 |
| 37 | W26 split | A larger ClientHello splits into two packets | The cause of the latency and of the legacy-server failures | iso scene "Packet split": ClientHello as a long slab that breaks into two slabs crossing the bridge | Click 1: classical ClientHello, one packet. Click 2: hybrid ClientHello, two packets. Ambient: both packets cross in a loop | Chrome blog; Apple support 122756 | Split from W26 because the packet split explains both costs | 1 |
| 38 | W28 | Hybrid X25519MLKEM768 combines both secrets | Safe while either half holds | iso scene "Combiner": two pipes (rust X25519, teal ML-KEM) merging into one block producing one key (split colour) | Click 1: X25519 pipe fills. Click 2: ML-KEM pipe fills. Click 3: combiner emits the key. Click 4: break one pipe (flash), the key stays | IETF draft | A hedge against both failures | 1.5 |
| 39 | new | Signing: classical against lattice-based post-quantum | Same job, signatures about 40 times larger (Chrome blog) | table. Columns: Algorithm, Type, Public key, Signature, Quantum | Rows (six): Ed25519 (32 B, 64 B), ECDSA P-256 (derived: 64 B raw, 70-72 B DER), RSA-2048 (256 B), ML-DSA-44 (1312 B, 2420 B), ML-DSA-65 (1952 B, 3309 B), ML-DSA-87 (2592 B, 4627 B). Row per click | FIPS 204 Table 2; RFC 8032 | Where: CertificateVerify and every certificate in the chain (slide 16); the hash-based family follows on slide 40 | 1.5 |
| 40 | 39 | Signing: hash-based post-quantum against the classical reference | SLH-DSA keeps a 32-byte public key, but its signature grows from 7856 to 29792 bytes | table. Columns: Algorithm, Type, Public key, Signature, Quantum | Rows (four): Ed25519 (32 B, 64 B) as reference, SLH-DSA-128s (32 B, 7856 B), SLH-DSA-128f (32 B, 17088 B), SLH-DSA-256s (64 B, 29792 B). Row per click | FIPS 205 Table 2; RFC 8032 | Split from slide 39 because seven rows exceeded the six-row limit; split by algorithm family | 1 |
| 41 | W25 split | ML-DSA and SLH-DSA are different designs | SLH-DSA has a 32-byte public key but a 7856-byte signature; ML-DSA-44 has a 1312-byte key and a 2420-byte signature | table. Columns: Algorithm, Basis, Public key, Signature, Standard | ML-DSA (FIPS 204, module-lattice) against SLH-DSA (FIPS 205, stateless hash-based), one row per click | FIPS 204, 205 | Split from W25 because W25 named three standards and the signing pair needs its own comparison | 1 |
| 42 | W27 | Post-quantum signatures add about 14 KB | Why authentication lags | chart-in-scene: bar of a handshake in KB, classical against swap (about +14 KB) on the "Link world" bridge | Click 1: classical handshake load. Click 2: ML-DSA about 40 times the ECDSA size. Click 3: about +14 KB. Click 4: the chain of slide 17 shown as the multiplier | Chrome blog | Why signatures wait | 2 |

### Visual outline: Deployment today (10 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 43 | W29 | A post-quantum handshake needs both sides | Client offers, server selects, otherwise classical | iso "Link world": client offers a group list, server picks one | Click 1: client offers hybrid first. Click 2: server supports it, hybrid chosen (teal). Click 3: server does not, fallback X25519 (rust). Ambient: dashes | Negotiation diagram | The negotiation is silent | 1 |
| 44 | W30 | Every major browser offers hybrid key exchange | Chrome, Edge 131; Firefox 132; Safari 26 | table. Columns: Client, Default since | Row per click | Cloudflare PQC support | Browsers are ready | 1 |
| 45 | W31 | Apple enabled it system-wide in iOS 26 | Large ClientHellos break some legacy servers | diagram: iOS and macOS box to a legacy server with a failed handshake | Click 1: system-wide on. Click 2: failure on legacy server | Apple support 122756 | Middlebox bugs | 1 |
| 46 | new | Mobile clients: Android and Flutter | Android 17 has no post-quantum key exchange in its TLS stack; Dart's dart:io never negotiates a hybrid group | table. Columns: Client, Post-quantum key exchange, Status. **Depends on the [UNVERIFIED] Android 18 item**: the Android 18 row reads "reported by press (Android Authority, 14 Dec 2026, firmware code in Beta 1); not stated in Android documentation" and carries a dashed border | Rows: Android 17 (ML-DSA in Verified Boot, no PQ TLS), Android 18 (reported, hedged), iOS 26 (supported), Flutter dart:io (no), cronet_http and cupertino_http (yes). Row per click; the Android 18 row last | Google blog; dart-lang/sdk issue 63670; Apple 122756; [UNVERIFIED] Android 18 | Say "reported", never "stated"; the note's claim for Flutter is corrected | 1.5 |
| 47 | W32 retitled | ALB and NLB policies with PQ in the name | TLS 1.3 only; three hybrid groups | iso scene "Listener": client, ALB slab, targets; a policy dial with PQ and classical positions | Click 1: client with TLS 1.3 reaches hybrid. Click 2: TLS 1.2 client gets classical. Click 3: groups listed on the dial | ELB docs; NLB docs | Policies, not a switch | 1.5 |
| 48 | W32 split | The default depends on the tool | Console picks a PQ policy; CLI, CloudFormation, CDK pick a classical one | iso "Listener" with two doors, console and IaC | Click 1: console door leads to ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09 (teal). Click 2: CLI, CloudFormation, CDK lead to ELBSecurityPolicy-2016-08 (rust). Click 3: NLB mirrors ALB | ELB docs; NLB docs | Split from W32 (2.5 min) because defaults are the operational fact | 1.5 |
| 49 | W33 | A server's TLS library decides readiness | OpenSSL 3.5 has ML-KEM; Ubuntu 22.04 and 24.04 ship 3.0 | iso scene "Stack": app, TLS library, OS as three slabs; the library slab labelled 3.0.2 against 3.5.0 | Click 1: stack. Click 2: Ubuntu 22.04 = OpenSSL 3.0.2, 24.04 = 3.0.13. Click 3: OpenSSL 3.5.0 (8 April 2025) with ML-KEM, ML-DSA, SLH-DSA | OpenSSL 3.5 notes; Launchpad | Correct the note: 22.04, not 22.4 | 1 |
| 50 | W34 | Public certificates stay classical | No root store accepts post-quantum certificates yet | table. Columns: Layer, Post-quantum today, Note | Rows: key exchange (yes), certificates (no), Chrome plan (Merkle Tree Certificates) | Cloudflare PQC support | Authentication is the open problem | 1.5 |

### Visual outline: Close and sources (3 min)

| # | From | Title (short) | Claim | Visual | Motion and clicks | Evidence | Notes hook | Min |
|---|---|---|---|---|---|---|---|---|
| 51 | W35 | Key exchange is solved and shipping; authentication is open | The next decade closes the signing gap | keynote board (`references/layout/keynote-summary.md`): 8 to 11 tiles in three groups, solved, partial, open (the board names no Android 18 claim) | Tiles enter by group, one click per group | Section summaries | One glance closes the talk | 2 |
| 52 | new | Sources | Every figure has a primary source | table. Columns: Fact, Source | The Verified facts table, in four pages of eight rows, one page per hold (Click 1-3: the presenter pages with Next; no extra slides) | Verified facts | Added for an academic audience; shown during questions | 1 |

### Isometric scenes

Each scene is built from `scripts/iso-kit.mjs` (`slab`, `bridge`, `billboard`, `label`, `packet`, `block`, `camTo`) and a shared world module so the camera carries between slides.

| Scene | Slides | Objects | Animates |
|---|---|---|---|
| Link world | 1, 14, 15, 16, 18, 25, 42, 43 | Client slab with laptop billboard, server slab with server billboard, bridge between them, packets, padlock billboards | Packets on the bridge per click; slab glow when a key is derived; ambient dashes along the bridge |
| Trapdoor | 4 | Press slab, two prime blocks, one large block, blocked-path marker | Primes merge; reverse path blocked; key opens the trapdoor |
| Paint | 6 | Two slabs, colour jars, public jar, eavesdropper billboard | Jars cross the bridge, mix on each slab |
| Curve walk | 8 | Grid slab, points, hop arcs | Hops from G; both land on abG |
| Key shelf | 13 | Shelf slab, session keys, long-term key billboard | Shred on session end; stolen key opens nothing |
| Chain | 17 | Root, intermediate, leaf slabs, seal billboards | Seals appear from the root down |
| Period finder | 20 | Row of slabs, violet machine billboard | Machine reads period; camera zooms |
| Lattice | 27 | Tilted slab with point grid, basis bridges | Basis vectors; short vector highlighted |
| Ring matrix | 30 | Matrix of block stacks | Rows then matrix then product with noise |
| Lockbox | 31, 32 | Two slabs, lockbox billboard, counters | Publish, encapsulate, decapsulate |
| Packet split | 37 | Long ClientHello slab, two split slabs | Split; ambient crossing |
| Combiner | 38 | Two pipes, combiner block | Fill, merge, break one pipe |
| Listener | 47, 48 | Client, ALB slab, target slab, policy dial, two doors | Dial position; doors lead to policy names |
| Stack | 49 | Three layer slabs | Version labels per click |

Ambient motion runs only on 14, 15, 32, 37 and 43 (flow along the bridge and counters, each meaning data in motion). Every other slide is still after its clicks, so tables can be read.

### Comparison tables

| Slide | Columns |
|---|---|
| 5 | Job, What RSA does, Where in TLS, Status in TLS 1.3 |
| 9 | Name, Curve, Field size, Standard, key_share bytes |
| 10 | Algorithm, Hard problem, key_share bytes, Forward secrecy, Quantum |
| 11 | Family, Hard problem, Used for, Signature size |
| 12 | Algorithm, Public key, Signature, Where it appears, Quantum |
| 21 | Algorithm, Job, Hard problem, Broken by Shor, Replacement |
| 26 | Date, Action, Scope |
| 29 | Equation, Without noise, With noise |
| 34 | FIPS, Algorithm, Job, Hard problem |
| 35 | Algorithm, Type, Client key_share, Server key_share, Quantum |
| 39 | Algorithm, Type, Public key, Signature, Quantum |
| 40 | Algorithm, Type, Public key, Signature, Quantum |
| 41 | Algorithm, Basis, Public key, Signature, Standard |
| 44 | Client, Default since |
| 46 | Client, Post-quantum key exchange, Status |
| 50 | Layer, Post-quantum today, Note |
| 52 | Fact, Source |

A table is held to six rows and five columns at 40 px at 1920 by 1080; a longer table splits into two plates or reveals row by row.

### Added and split slides

| New # | Split from or added for | Why |
|---|---|---|
| 5 | W4 | RSA mechanism and RSA's two jobs in TLS were one slide; the roles set up slides 10 and 12 |
| 8 | W7 | Scalar multiplication is a mechanism and gets its own iso scene |
| 10 | new | Key-exchange depth: a classical table of all five mechanisms (finite-field DHE added at Storyboard round 1) before the post-quantum comparison on slide 35 |
| 12 | new | Same for signing: classical table before slide 39 |
| 16 | W11 | Locate key_share (key exchange) and CertificateVerify plus chain (signing) in the handshake |
| 17 | W12 | The certificate chain is the signing cost and needs its own scene |
| 21 | W14 | Map Shor to each algorithm in a table |
| 29 | W21 | The toy LWE example had 2.5 minutes and its own table |
| 32 | W23 | KeyGen, Encaps and Decaps with their byte sizes are a mechanism |
| 35 | new | Key exchange, classical against post-quantum: sizes in one table |
| 37 | W26 | The packet split explains the latency and the legacy-server failures |
| 39 | new | Signing, classical against lattice-based post-quantum: sizes in one table |
| 40 | 39 (split; parent 39) | Row limit: slide 39 held seven rows against the six-row table limit; the hash-based SLH-DSA rows moved to slide 40 |
| 41 | W25 | The two signing standards are different designs and need a comparison |
| 46 | new | Android and Flutter were in the meeting note and corrections but had no slide |
| 48 | W32 | The default-by-tool fact is the operational point and was 2.5 minutes |
| 52 | new | Academic audience: sources table, one slide paged by the presenter in four holds of eight rows |

### New facts to add to Verified facts before the script (fetched 2026-12-21)

| Fact | Source | Status |
|---|---|---|
| X25519MLKEM768: client share 1216 bytes (1184 ML-KEM encapsulation key plus 32 X25519); server share 1120 bytes (1088 ciphertext plus 32) | [IETF draft-ietf-tls-ecdhe-mlkem](https://datatracker.ietf.org/doc/draft-ietf-tls-ecdhe-mlkem/#:~:text=The%20size%20of%20the%20client%20share%20is%201216%20bytes) | Verified (text read) |
| SecP256r1MLKEM768: client share 1249 bytes (65 secp256r1 plus 1184); server share 1153 bytes. SecP384r1MLKEM1024: client share 1665 bytes (97 plus 1568). Uncompressed point: 65 bytes for P-256, 97 for P-384 | [IETF draft-ietf-tls-ecdhe-mlkem](https://datatracker.ietf.org/doc/draft-ietf-tls-ecdhe-mlkem/#:~:text=The%20size%20of%20the%20client%20share%20is%201249%20bytes) | Verified (text read); the SecP384r1MLKEM1024 server share is in the row below |
| ML-DSA sizes in bytes (private, public, signature): ML-DSA-44 2560, 1312, 2420; ML-DSA-65 4032, 1952, 3309; ML-DSA-87 4896, 2592, 4627 | NIST FIPS 204, Table 2, PDF page 26 (printed page 16); PDF, no fragment, cite page and table | Verified (read with pypdf) |
| SLH-DSA-SHA2-128s and SHAKE-128s: public key 32 bytes, signature 7856 bytes; 128f: 32 and 17088; 256s: 64 and 29792 | NIST FIPS 205, Table 2, PDF page 53 (printed page 43); PDF, no fragment | Verified (read with pypdf) |
| Ed25519 public key 32 bytes; signature 64 bytes (R, 32 octets, plus S, 32 octets) | [RFC 8032](https://datatracker.ietf.org/doc/html/rfc8032#:~:text=Form%20the%20signature%20of%20the%20concatenation%20of%20R) | Verified (text read) |
| CertificateVerify "is used to provide explicit proof that an endpoint possesses the private key corresponding to its certificate" and "provides integrity for the handshake up to this point" | [RFC 8446 section 4.4.3](https://datatracker.ietf.org/doc/html/rfc8446#:~:text=explicit%20proof%20that%20an%20endpoint%20possesses) | Verified in the RFC text file; the HTML fragment was not matched by the fetch tool |
| RSA-2048 signature 256 bytes (RFC 8017 section 8.2.1, length k of the modulus); finite-field DHE ffdhe2048 key share 256 bytes (RFC 7919 Appendix A.1, RFC 8446 section 4.2.8.1); ECDSA P-256 signature raw 64 bytes, DER 70 to 72 bytes (RFC 3279 section 2.2.3, RFC 6979 Appendix A.2.5) | see the three rows added to Verified facts | Resolved at build step 1 (2026-12-22): RSA and DHE verified by an RFC statement plus a division; ECDSA printed as "derived" with its arithmetic |
| X25519 and P-384 field sizes: X25519 works over the prime field GF(2^255 - 19), a 255-bit prime (the 2^255 - 19 prime, recommended for the ~128-bit security level); secp256r1 and secp384r1 are named TLS 1.3 groups (secp256r1(0x0017), secp384r1(0x0018)). P-256 and P-384 field sizes are 256 and 384 bits: SEC 2 Table 1 lists secp256r1 with 256 bits and secp384r1 with 384 bits; NIST SP 800-186 gives p = 2^256 - 2^224 + 2^192 + 2^96 - 1 (P-256, section 3.2.1.3) and p = 2^384 - 2^128 - 2^96 + 2^32 - 1 (P-384, section 3.2.1.4). FIPS 186-5 itself does not list curve parameters (it points to SP 800-186), so it is not cited | [RFC 7748 section 4.1](https://datatracker.ietf.org/doc/html/rfc7748#section-4.1); [RFC 8446 section 4.2.7](https://datatracker.ietf.org/doc/html/rfc8446#section-4.2.7); SEC 2 v2 Table 1, PDF page 8 (printed page 4), [secg.org/sec2-v2.pdf](https://www.secg.org/sec2-v2.pdf); NIST SP 800-186 PDF pages 21-22, [NIST.SP.800-186.pdf](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-186.pdf); PDF, no fragment, cite page and section | Verified (text read; PDFs read with pypdf) |
| NIST SP 800-57 Part 1 Rev. 5, Table 2 (PDF pages 67-68, printed 54-55): security strength 128 bits pairs with AES-128, FFC L = 3072 and N = 256, IFC (RSA) k = 3072, ECC f = 256-383; 192 bits pairs with k = 7680 and f = 384-511. The size ratio 12 is derived: 3072 / 256 = 12 (RSA modulus bits over the smallest ECC size in the 128-bit row). The footnote says the estimates change when quantum computing becomes practical, so slide 7 states the classical comparison only | NIST SP 800-57 Part 1 Rev. 5, Table 2, PDF pages 67-68; [NIST.SP.800-57pt1r5.pdf](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf) (doi 10.6028/NIST.SP.800-57pt1r5); PDF, no fragment, cite page and table | Verified (read with pypdf); ratio 12 derived |
| RSA-2048 public key: the modulus n is 2048 bits, 256 B (2048 / 8, derived). RFC 8017 section 3.1 defines the public key as the pair (n, e) and section 8.2.1 uses "the length in octets of the RSA modulus n" (k). A DER SubjectPublicKeyInfo is larger because of the exponent and the ASN.1 wrapper (RFC 8017 Appendix A.1.1); the deck prints only "modulus 256 B" | [RFC 8017 section 3.1](https://datatracker.ietf.org/doc/html/rfc8017#section-3.1); [RFC 8017 section 8.2.1](https://datatracker.ietf.org/doc/html/rfc8017#section-8.2.1) | Verified (text read); 256 B derived by 2048 / 8 |
| SecP384r1MLKEM1024: the draft states "The size of the server share is 1665 bytes (1568 bytes for the ML-KEM part and 97 bytes for secp384r1)": 1568 B ML-KEM-1024 ciphertext plus 97 B P-384 uncompressed point. ML-KEM-1024 encapsulation key and ciphertext are both 1568 B (decapsulation key 3168 B, shared secret 32 B). Text read from draft-ietf-tls-ecdhe-mlkem-03 (November 2025) | [IETF draft-ietf-tls-ecdhe-mlkem](https://datatracker.ietf.org/doc/draft-ietf-tls-ecdhe-mlkem/#:~:text=The%20size%20of%20the%20server%20share%20is%201665%20bytes); NIST FIPS 203 Table 3, PDF page 48 (printed page 33), [NIST.FIPS.203.pdf](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf); PDF, no fragment, cite page and table | Verified (text read; PDF read with pypdf) |

### Flags

| Flag | Where | Handling |
|---|---|---|
| [UNVERIFIED] Android 18 beta PQ key exchange | Slide 46 only | Worded "reported by press, not in Android documentation"; dashed row; the closing board (51) does not name it |
| Sizes sourced at build step 1 | Slides 10, 12, 39 | RSA-2048 signature 256 B (RFC 8017 8.2.1) and ffdhe2048 key share 256 B (RFC 7919 A.1, RFC 8446 4.2.8.1) are sourced; ECDSA P-256 prints "derived": raw 64 B (2 x 32), DER 70-72 B. See Verified facts |
| Slide order change | W27 now 42, W28 now 38 | Hybrid closes key-exchange half; signing size after the signing comparison |
| Per-slide minutes | All | Several carried slides lose 0.5 to 1 minute against the word outline because split parents share the time; the total moves from 66 to 67 |

### Look directions - neutral look

Look A was set aside as too niche (2026-12-22). "Neutral" is a constraint (professional, plain, not niche), not a fixed colour and font set. Content, slide order, the 52 slides, the 173 holds, the sources and the content fixes do not change; only the look changes. Each direction below is designed for this deck and differs from the others in layout (header, footer, how the claim and the visual share the slide), in card and table treatment, in how the isometric scenes are drawn, and in use of space, not only in colour. All three keep the colour rule: classical = warm hue, post-quantum = cool teal hue, hybrid = a left/right split of both, quantum attacker = violet or magenta. Colour is never the only carrier: every classical or post-quantum item also names the algorithm in text.

#### Shared by all three directions

| Item | Rule |
|---|---|
| Chrome removed from look A | No "Fig. N" frame, no corner-bracket plate, no hairline plate border, no italic magazine caption, no paper colour, no serif |
| Claim | One plain line of the slide's claim from this file, 40 px, regular weight (B and C under the title, D in a strip under the card) |
| Plate box | The body box keeps the size and place it has in look A (1724 x 592 inside for a one-line title, 524 for two), so no isometric geometry, fit() call or `plateH()` value changes. Under the claim-under-title layout (B, C) the 64 px band below the box is left empty; a later round may give it to the box (BODY h 592 to 656) and the scenes refit from the same world points |
| Fonts | Named as in the HyperFrames font list (`references/format.md` of the hyperframes skill, "Bundled": Inter, JetBrains Mono, IBM Plex Mono and others; `npx hyperframes docs` has no font list). The slides ship the files with `@font-face`, as look A does: Inter variable (latin and latin-ext woff2, 100 to 900), JetBrains Mono, IBM Plex Mono 400/600/700 |
| Colour not for chrome | The one accent colours chrome only (rules, page number, progress); it never colours data. Classical, post-quantum, hybrid and attacker colours never colour chrome |
| Text size | Audience text stays at 40 px or more; footer and rail text is 24 to 26 px as in look A |
| Soft tints | A tint behind coloured text (slide 10 "broken" cells) is the colour mixed into the card at 2.5 to 9 percent, chosen so the coloured text on it keeps 4.5:1 |

#### Direction B - Ledger (white and slate, one blue accent, one family)

B is the colour and type base (2026-12-22); its layout was replaced: one frame for every slide (title, claim line, one slate card, footer) gives every slide the same title pair and no content text. The 3D and isometric scenes are accepted as they are. The new layout system keeps B's palette, Inter and flat-shaded scenes and replaces the frame; see "Layout system".

Layout: the title sits at the top left with a 10 px blue bar beside it; the claim is the line under the title in muted slate; the body is one slate-100 rounded card (radius 18, no border, no shadow); the footer is a slim line under the body with the section at the left and the page number in blue at the right. Everything left-aligned on one edge, a lot of white around the card. Tables: header in slate 600 weight 28 px over a 2 px ink rule, 1.5 px slate-300 row rules, no zebra, no verticals; the quantum column gets a faint classical tint. Cards on slide 51 are white on the slate card. Iso scenes: flat-shaded, white tops with two light-slate side tones and a thin slate outline, no shadows, no glow (like an architecture diagram).

| Role | Hex | On background | On card |
|---|---|---|---|
| Background | `#FFFFFF` | | |
| Surface (card) | `#F1F5F9` | | |
| Ink | `#0F172A` | 17.85 | 16.30 |
| Muted ink | `#475569` | 7.58 | 6.92 |
| Accent (blue, chrome only) | `#1D4ED8` | 6.70 | 6.12 |
| Classical (vermilion) | `#C2380A` | 5.43 | 4.96 |
| Post-quantum (teal) | `#1D6B72` | 6.18 | 5.64 |
| Hybrid | `#C2380A` left half, `#1D6B72` right half, white label | 5.43 / 6.18 | |
| Quantum attacker (violet) | `#AA0CDF` | 5.49 | 5.01 |
| Grid line | `#CBD5E1` (line, not text) | 1.48 | |

Fonts: Inter for everything (titles 700, labels 500 to 600). Bytes and message names are Inter 600 with tabular figures, so B has no monospace.

#### Direction C - Cards (light grey, white floating cards, one indigo accent)

Layout: two white cards float on the grey page. The top card holds the title and, under it, the claim in indigo; the second card holds the visual; the footer is two pills (section in light indigo at the left, page in solid indigo at the right). The page reads as stacked panels with soft shadows and large radii (26 px). Tables: indigo-tinted header band with rounded ends, light zebra rows, 1 px row rules. Slide 51 tiles are grey on the white card. Iso scenes: soft-shadow style: light-grey tops, mid-grey outlines (the dark outline is overridden), and a soft drop shadow under the whole scene, so slabs look like objects resting on the card.

| Role | Hex | On background | On card |
|---|---|---|---|
| Background | `#F3F4F6` | | |
| Surface (card) | `#FFFFFF` | | |
| Ink | `#111827` | 16.12 | 17.74 |
| Muted ink | `#4B5563` | 6.87 | 7.56 |
| Accent (indigo, chrome only) | `#4338CA` | 7.18 | 7.90 |
| Classical (amber-brown) | `#B35009` | 4.69 | 5.16 |
| Post-quantum (teal) | `#1D6B72` | 5.62 | 6.18 |
| Hybrid | `#B35009` left half, `#1D6B72` right half, white label | 5.16 / 6.18 | |
| Quantum attacker (magenta-violet) | `#A912C9` | 5.28 | 5.81 |
| Grid line | `#D1D5DB` (line, not text) | 1.34 | |

Fonts: Inter for titles, claims and labels; JetBrains Mono for bytes, hex and message names.

#### Direction D - Console (dark slate, one cyan accent)

Layout: a thin cyan progress line runs along the top edge and grows with the page number; a 72 px left rail carries the section (vertical text) at the top and the page number (vertical, cyan) at the bottom, so there is no footer; the title is large and alone at the top; the card below it has a thin slate border; the claim sits under the card in a console strip with a cyan tick. The title block and the claim are apart, which uses the height differently from B and C. Tables: mono uppercase cyan header over a cyan rule, 1 px slate row rules. Iso scenes: outline and glow: dark blue-slate faces, bright outlines in light slate, a faint cyan glow, teal glow edges on active slabs; the scene looks lit from inside on the dark card.

| Role | Hex | On background | On card |
|---|---|---|---|
| Background | `#0F172A` | | |
| Surface (card) | `#1E293B` | | |
| Ink | `#F1F5F9` | 16.30 | 13.35 |
| Muted ink | `#A3B1C6` | 8.21 | 6.73 |
| Accent (cyan, chrome only) | `#38BDF8` | 8.33 | 6.83 |
| Classical (orange) | `#F46A25` | 5.90 | 4.83 |
| Post-quantum (mint teal) | `#5EEAD4` | 12.07 | 9.89 |
| Hybrid | `#F46A25` left half, `#5EEAD4` right half, dark `#0F172A` label | 5.90 / 12.07 | |
| Quantum attacker (violet-magenta) | `#D15FF7` | 5.69 | 4.66 |
| Grid line | `#334155` (line, not text) | 1.72 | |

Fonts: Inter for titles, claims and labels; IBM Plex Mono for bytes, the rail and table headers. Text on a coloured fill is dark, not white (white on `#F46A25` is 2.9).

#### Contrast and colour-blind check

All text colours pass 4.5:1 on both the page background and the card (tables above, WCAG relative luminance). Coloured text on its own soft tint, as measured in the previews: B 4.63 (classical), 5.26 (post-quantum), 4.60 (attacker); C 4.55, 5.45, 5.01; D 4.69, 9.31, 4.54. Text on solid fills (labels on the hybrid halves): B and C white at 5.16 to 6.18, D dark at 5.69 to 12.07. Colour-blind separation was checked by simulating protanopia, deuteranopia and tritanopia (Machado 2009 matrices, severity 1.0) and measuring CIE76 colour difference between the data colours; 40 or more is clearly separable, under 20 is poor.

| Pair (data colours) | B prot / deut / trit | C prot / deut / trit | D prot / deut / trit |
|---|---|---|---|
| classical / post-quantum | 52 / 69 / 107 | 55 / 68 / 89 | 60 / 70 / 127 |
| classical / attacker | 121 / 121 / 59 | 115 / 110 / 35 | 119 / 117 / 48 |
| post-quantum / attacker | 70 / 54 / 68 | 61 / 43 / 73 | 77 / 53 / 90 |

Every data pair stays at 35 or more in all four vision types. The look A pair rust and teal was not re-measured. The accent is excluded because it never colours data (blue against the attacker violet is 7 to 26 under protan and deutan in B and C, which is why the accent stays on chrome). Search method: classical hue 15 to 45, post-quantum 150 to 195, attacker 285 to 335, kept only where text contrast is 4.6 or more on page and card.

#### Isometric scenes under a neutral look

All 23 isometric slides stay isometric at full strength, with the same geometry, the same camera moves and the same clicks; no scene is reduced or simplified, and no slab, billboard, label, packet or bridge is removed. What changes is the rendering style per direction (B flat-shaded outline, C soft shadow, D outline and glow, as written above): slab and bridge fills and side shading come from the new palette, labels use the new sans font, there is no paper texture, and packets keep their glow in the classical colour (the blocked packet in the attacker colour).

Read from the code: `engine/skill/iso-kit.mjs` is not touched and has no look in it except the defaults that `theme()` overrides. The whole scene look comes from the `K.theme({...})` call in `setLook()` in `slide/src/world.mjs` (face, shadow, edge, text, font, mono, base, flow, flowTop, sphere, blocked, blockedSphere, blockEdge) and from `PAL` in the same file, so only values change; no kit parameter, geometry, `fit()`, `off()` or `LINK` constant changes. The shadow value is what darkens or lightens the side faces and also the label halo, so it is set per direction (B `#CBD5E1`, C `#D1D5DB`, D `#0B1220`). The outline and shadow styles are a few CSS rules on the plate svg in `look.css` (stroke override, `drop-shadow` filter). One limit seen in the previews: the laptop and server billboards are fixed icon files (never recoloured, by the official icon rule), so they keep their cream face in every direction.

#### Impact of a restyle (measured read-only on the committed deck)

| Where | What carries the look | Change for a restyle |
|---|---|---|
| `slide/src/look.css` | Palette variables, font-face, header, body, plate, caption, footer, table, skeleton | Rewritten (shared file). Dropping the serif is one line: `--serif` can alias the sans, which restyles the 32 slides that use `var(--serif)` or `pq-serif` without touching them |
| `slide/src/world.mjs` | `PAL` (8 hex), `BODY`, `setLook()` theme (font names, 13 theme values) | Palette and theme values changed; geometry untouched |
| `engine/deck/build.mjs` | Chrome markup per slide: kicker with "Fig. N", `pq-plate` figure, `pq-caption` with `data-fig`, footer with brand | Chrome template rewritten per direction (about 12 lines). Class hooks `fcaj-*` stay so the shared audits keep working; D adds a progress bar and rail |
| `engine/deck/fit-titles.mjs` | Measures title wrapping in the built page | No code change; must be rerun, because Inter is wider than Source Serif 4 and some titles change line count |
| `slide/src/14/lib.mjs` | `FILL` colours, `MONO` and `SANS` font strings, chip badge `#fff`, `plateH()` (plate height constants 771, 703, 64) | Colours and fonts changed once; it serves the generators of 13, 14, 15, 16, 17, 18 and 43. `plateH` stays valid if the plate box is kept (option 1 above) |
| `slide/src/09/table.mjs` | Table CSS and note font | Font and colour variables only |
| 25 slide folders with literal hex | Authored files hold 6-digit hex outside variables: 03, 04, 06, 10, 12, 14, 19, 20, 21, 22, 23, 24, 28, 30, 32, 34, 35, 37, 38, 39, 40, 41, 42, 49, 51 (1 to 8 distinct values each; 32 distinct values deck-wide: the look A palette, its tints and shades, white and the six paint colours of slide 6). Also `rgba(27,31,42,..)` and `#fff` literals | Replace with variables or the new values; slide 6 jar colours stay |
| 15 slide folders with literal font names | 01, 03, 14, 19, 20, 22, 23, 25, 27, 30, 31, 32, 37, 38, 49 write `'Source Serif 4'`, `'Source Sans 3'` or `'JetBrains Mono'` into SVG `font-family` attributes | Replace with a shared font constant exported by `world.mjs` |
| Slides that only use variables and `PAL` | The other 23 (02, 05, 07, 08, 09, 11, 13, 15, 16, 17, 18, 26, 29, 33, 36, 43, 44, 45, 46, 47, 48, 50, 52) | No source edit; they restyle when the shared files change and the generators rerun |
| Width of the new font | Inter is about 8 to 12 percent wider than Source Sans 3 | Seen in the previews: slide 51 tile captions wrapped to three lines and overflowed into the next row until the tile padding was cut and the caption set to 30 px with -0.015em tracking (the preview patch). The same check is needed on every slide with dense text (tables 34 to 41, 44, 46, 50, 52 and the iso chips). Six claims exceed one line at 40 px (slides 16, 32, 40, 41, 46, 48; 67 to 115 characters), so B and C need a two-line claim for them (50 px more) or a reworded claim, a word-outline change |


### Layout system

Look B (Inter, white and slate, one blue accent, the rust, teal, hybrid and violet colour meaning) and the 3D and isometric scenes are kept as they are. The layout is replaced. **Lesson recorded: a single shared frame for every slide (title, subtitle, one box in the middle holding the visual) did not work.** It gave every slide the same kind of title pair and no content text, so a viewer could not tell which section the slide belonged to, what the topic was or what the slide said, and the illustration-only slides were hard to follow without a presenter. The academic parts were one table style, which was monotone. Layouts must vary, a slide a viewer could not follow without the presenter must carry a short text, and academic content takes several forms.

**Principles, not rules.** The navigation and the academic forms below are principles to weigh per slide. An illustration-led slide may carry little or no text when the picture already says it; text is added only where a viewer would not understand the slide without a presenter. The section marker and the layout variety are applied flexibly: no slide is forced to show a key point, labels or the full section bar. Every slide of the mapping carries a per-slide choice (none, key point, or key point plus labels; full bar, mini marker or band) with its reason, and the groups are explained under "Text and marker by group".

Content, the order of the 52 slides, the 173 holds, the sources, the titles and the speaker script do not change. Only the layout, the navigation, the added content text and the form of the academic slides change.

#### Findings on the single shared frame

| Finding | Cause in the committed look B deck | What the layout system changes |
|---|---|---|
| 1. Every slide has the same frame | `build.mjs` writes one frame for all slides: header with title, a claim line under it, one `pq-plate` card, a footer | 14 layout patterns below; the generator picks one per slide from `meta.json` |
| 2. Cannot tell the section and the topic | The section is 26 px grey text in the footer (`pq-brand`), the page number sits beside it, and the claim line repeats the title in other words | A section bar with the five names at the top of every slide, the current one lit; a statement title; a larger opener band on the first slide of each section |
| 3. Illustration slides cannot be read without a presenter | The claim line is 3 to 9 words and nothing labels the scene | Per slide: none, a key-point line (at most about 25 words), or a key point plus 2 to 4 labels, legend items or numbered notes, chosen by what the picture already says (6 slides none, 22 key point, 24 key point plus labels) |
| 4. The academic parts are one table style | 17 slides use the ledger table | 9 forms, mapped below; only 3 slides keep a real table (10, 46, 52) |

#### Navigation system (principles; the default for a content slide)

| Element | Rule | Measured at 1920 x 1080 |
|---|---|---|
| Section bar | The default (41 slides, counting 2, 51 and 52 in their unlit or passed state). Top edge, 60 px high, five segments: Foundations, Quantum threat, New mathematics, Standards, Deployment. The current segment is lit (blue number disc, bold ink name, 6 px blue underline); passed segments are slate; coming ones are grey outlines. Slide counter "N / 52" at the right in blue. Text 26 px, the same size look B gave the footer, because the bar is chrome that the audience scans and does not read | `v3-nav`, 96 px side padding |
| Opening and close | Slides 1 and 2 show all five segments in the coming state (nothing is lit yet; slide 2 is the agenda that names them); slides 51 and 52 show all five as passed. No sixth segment, so the bar stays five names | Slide 51 |
| Title | A statement of the claim, 54 px bold, one or two even lines (`text-wrap: balance`), top at 76 px. The titles stay exactly as in the word outline: the longest (slide 27, 117 characters) wraps to two even lines | Slides 27, 31, 51 |
| Key-point line | Where used (46 slides): one line of at most about 25 words, 40 px, either under the title (full-width layouts, up to two lines) or at the top of the text column (split layouts, with a 8 px blue bar). It is the former claim, widened into a sentence from Verified facts or the existing claim | Slides 21, 27, 31, 51 |
| Labels | Where the picture needs them (24 slides): 2 to 4 short phrases, numbered notes, legend items or chips, 40 px. No paragraphs | Slides 27, 31, 35, 39 |
| Footer | Removed. The section and the number moved to the bar, so the body gains the 150 px the footer took: the plate is 856 px tall under a one-line title (707 px in look B) and 800 px under a two-line title | |
| Colour | The blue accent stays chrome only (bar, counter, key-point bar). The opener band is ink `#0F172A` with white text and a light blue `#A5C0FF` for its number (9.6:1 on the band); rust, teal, hybrid and violet keep their data meaning | |

| Mini marker | Where the picture speaks and a full bar would only add noise (5 slides: 6, 13, 18, 37, 48): a 52 px line with a blue number disc, the section name, five small progress ticks and "N / 52" at the right. It keeps the section and the number visible without a bar. Slide 1 (cover) shows the counter only | Slide 6 |

#### Text and marker by group

| Group | Slides | Text | Marker | Reason |
|---|---|---|---|---|
| Picture speaks | 1, 6, 13, 18, 37, 48 | none (title only; the scene's own labels carry the rest) | counter only on 1; mini marker on the rest | The scene already names every actor and state (client, server, eavesdropper, same colour; session keys shredded; stolen key; one packet or two; the two doors), so a key point would repeat the title |
| Needs one line | 2, 7, 8, 12, 17, 22, 23, 24, 25, 28, 30, 32, 33, 36, 38, 40, 42, 44, 47, 49, 51, 52 | key point only | bar | The chart, board or scene is labelled by itself, but the claim has a second half the picture does not state (a ratio, a condition, a caveat) |
| Needs labels | 3, 4, 5, 9, 10, 11, 14, 15, 16, 19, 20, 21, 26, 27, 29, 31, 34, 35, 39, 41, 43, 45, 46, 50 | key point plus 2 to 4 labels, numbered notes or legend | bar; band on 3, 19, 27, 34, 43 | A viewer could not tell which part of the picture or which column matters without a presenter: the numbered steps of a handshake, the legend of a lattice, the groups of a table, the two sides of a comparison |

Flexibility: the choice is per slide and the generator reads it from `meta.json` (`text`: none, key, labels; `marker`: bar, mini, band). A slide can move between groups without a new layout.

#### Section openers: no new slide, no new hold

The deck keeps 52 slides and 173 holds, so an opener is a treatment of the first slide of a section, not a slide of its own. It is a 250 px ink band that replaces the 60 px bar on that slide: the same five segments (dark skin), the big section number (132 px), "Section N of 5", the section name (76 px) and one question the section answers (40 px). Under the band the slide carries its normal title, key point and picture. The band is part of the slide markup and enters with the header at 0 s of beat 1, so no beat or hold is added or moved.

| Section (time budget) | Slides | Opener on slide | Question in the band |
|---|---|---|---|
| Opening | 1-2 | none: slide 1 is the cover hook and slide 2 is the agenda that names the five parts | |
| Foundations | 3-18 | 3 | How do the classical algorithms in TLS work? |
| The quantum threat | 19-26 | 19 | What can a quantum computer break, and when? |
| New mathematics | 27-33 | 27 | What replaces the problems Shor breaks? |
| Standards and the two cost slides | 34-42 | 34 | What did NIST standardize, and what does it cost? |
| Deployment today | 43-50 | 43 | Who ships it today? |
| Close and sources | 51-52 | none: slide 51 is the keynote board that closes the talk, slide 52 the sources | |

Five openers: slides 3, 19, 27, 34, 43. Slide 1 is the hook of the talk, not a section, so it gets no opener band (its bar stays unlit). An opener costs 190 px of height against a content slide (band 250 against bar 60), so each opener slide uses a split body: text column left, picture right (slide 27, 43) or cards below the title (3, 34) or two panels (19). Checked on slide 27: the lattice scene fits a 1088 x 612 card at full strength. Nothing here needs an extra slide or hold; a stand-alone opener slide would add a slide, and merging the band into the previous slide's last hold is worse, so neither is used.

#### Layout system: 14 patterns

Geometry in px at 1920 x 1080. "Click" = how the holds reveal; the existing holds and beats stay and map onto the parts named.

| Id | Pattern | Wireframe (description) | When | Text rules | Clicks reveal |
|---|---|---|---|---|---|
| L1 | Section opener | Ink band 250 px (bar, number, name, question) over a normal slide; below: title, then a split or a card body | First slide of a section (3, 19, 27, 34, 43) | Band text 76 and 40 px; below it follows the pattern of its body | Band is at rest in beat 1; the body follows its own beats |
| L2 | Hero scene with callouts | Scene across the full body (1728 x 800); 3 to 4 numbered callout discs on the scene; a legend strip at the bottom; key point under the title | A mechanism that is the whole point and needs the full width (iso) | Callouts 40 px, one to four words; key point one line | One callout per beat, in the order of the beats |
| L3 | Scene left, text right | Scene card 1180 x 800 at the left; right column 516 px: key point with blue bar, then 3 labels | A scene whose labels fit the column (iso) | Key point at most 25 words; labels at most 6 words | Labels light in step with the beats |
| L4 | Text left, scene right | Mirror of L3: column 610 px left, scene card 1088 x 800 right | Same, for rhythm: the eye alternates sides | As L3 | As L3 |
| L5 | Two-column comparison | Two cards (828 px each) under coloured header bands; a takeaway strip under both | Classical against post-quantum, before against after | Header 44 px; rows name (40 px bold), value (40 px), one bar per row on a shared axis where sizes compare; strip with the delta | Left column first, then right, then the strip |
| L6 | Timeline or ladder | A horizontal rail with 3 to 4 marks and a caption card under each | Dates, ordered steps, a growth in size | Mark label 40 px; caption at most 10 words | One mark per beat |
| L7 | Annotated diagram | Diagram card (about 1180 x 800) with numbered discs; the right column holds the key point and the numbered notes 1 to 3 | A diagram whose parts need a sentence each | The disc number matches the note; notes at most 6 words | Note k lights when disc k appears |
| L8 | Definition cards | A row of 2 to 3 white cards on the slate plate: term (44 px bold), one-line meaning, one number or equation | A few named things to define side by side | Term, meaning at most 12 words, one figure | One card per beat |
| L9 | Matrix or grid | Rows (algorithms) by columns (jobs), filled and empty discs, chips for values, a legend strip under it | Algorithm by job, grouped properties | Chips 40 px; headers 28 px as in the ledger; legend 40 px | Row per beat; the Shor or quantum column fills with the last beat |
| L10 | Bars with takeaway panel | Bar card (1160 x 856) at the left on a log axis, panel 536 px at the right with one big figure and the key point | Sizes that differ by factors | Axis 26 px; value labels 40 px at the bar end; panel figure 170 px | Bar per beat; the figure in the panel on the last beat |
| L11 | Keynote board | Key-point line, then the board of tiles (summary rule of `keynote-summary.md`) filling the plate | Closing summary (51) | Figures 76 px, captions 40 px | Group of tiles per beat |
| L12 | Process strip | 3 to 5 step cards in a row joined by arrows, key point above | Ordered steps, an agenda | Step name 44 px, one line under it | Step per beat |
| L13 | Cheat sheet or paged strip | A dense list in two columns with a page indicator "1 / 4" | Reference material (the sources) | Table text stays 40 px; eight rows per page | Page per hold |
| L14 | Big number | One number at 170 px, its unit and key point beside it, a small proof bar or scene | One number carries the claim | Number 170 px; one line of key point | The number lands first, then its comparison |

Rules for the system: the same layout may not be used for more than 8 slides (the most used is L3 with 7); no two neighbouring slides share a layout except 14 and 15, which keep the same Link world scene in the same place so that the camera hand-off still reads as one scene (the exception the storyboard already makes); a scene or chart is never reduced or simplified to fit a layout, the scene is refit from the same world points with `fit()`; the picture card is slate `#F1F5F9`, cards on it are white, as in look B.

#### Academic forms (replace the single ledger table)

| Id | Form | Reason it was chosen | Slides |
|---|---|---|---|
| F1 | Grouped table with banded groups | The rows fall into natural groups (elliptic curve, finite field, RSA; Android, Apple, Dart); bands show the grouping that a flat table hides. Stays a real table: 6 rows x 5 columns at most, 40 px | 10, 46 |
| F2 | Size-scaled bars on a log axis, labelled values | The point is a ratio (38 times, 40 times); bars to scale show it at once where a column of numbers needs reading. Log axis because 32 B and 1665 B do not fit a linear axis | 35, 39 (paired bars inside two columns) |
| F3 | Definition cards | Three or fewer named items with a one-line meaning and one figure; a card says what a row cannot | 5, 9, 34, 41, 44 |
| F4 | Matrix, algorithm by job | The data is a relation (which algorithm does which job, which problem Shor solves, which replaces it) | 21 |
| F5 | Dumbbell on one axis | Public key and signature of one algorithm are two points on the same byte axis; the gap is the signature cost | 12 |
| F6 | Annotated rows with icon and one-line meaning | A short list where each row needs a sentence, not a column | 11 |
| F7 | Ladder or stepper | Ordered by date or size: the order is the point | 26 (2030, 2035 and the 2030 and 2031 deadlines), 40 (64, 7856, 17088, 29792 bytes) |
| F8 | Legend strip with status pills | Three rows with a yes, no or planned status read faster as pills than as table cells | 50 |
| F9 | Paged table | Eight rows per page, four pages, four holds: kept exactly (slide 52) | 52 |
| F10 | Worked columns | A worked example reads as two columns, with and without noise, not as a grid | 29 |

17 table slides, 17 forms: F1 2, F2 2, F3 5, F4 1, F5 1, F6 1, F7 2, F8 1, F9 1, F10 1. The 6 x 5 limit, the 40 px rule and the paged slide 52 hold where a real table remains (10, 46, 52). **Android 18 stays on slide 46 only**, as a dashed row marked "reported by press, not in Android documentation"; slide 51 and every key-point line leave it out. The non-table academic slides keep their charts: 7 (bars, L10), 22 (log bars, L10), 23 (big number, L14), 36 (big number with bars, L14).

#### Mapping of the 52 slides

Key points use only Verified facts, New facts and the existing claims; the draft line of a "none" slide is shown in brackets for reference. Sections: F = Foundations, T = Quantum threat, M = New mathematics, S = Standards, D = Deployment. "Opening" and "Close" slides show the bar without a lit segment.

| # | Sec | Marker | Layout | Form | Text | Key-point line (draft) | Labels (draft) | Why this layout and this text level |
|---|---|---|---|---|---|---|---|---|
| 1 | Opening | counter only | L2 hero |  | none | none (optional: Shor's algorithm breaks RSA, Diffie-Hellman and elliptic curves. AES stays safe.) | none; the scene's own labels | The hook is one picture; full width keeps the padlock scene large |
| 2 | Opening | bar | L12 process strip |  | key point | Five parts, from the mathematics of TLS to what is deployed today. | none; the picture or chart carries its labels | The agenda is a sequence; the strip is what the bar will light later |
| 3 | F | band | L1 opener + L8 cards | F3 | key point + labels | A key exchange agrees a secret, a signature proves who holds it, and symmetric encryption protects the traffic. | Key exchange: agree in public / Signature: prove identity / Symmetric key: encrypts the traffic | The first section needs its band; two jobs plus the result are three cards |
| 4 | F | bar | L3 scene left |  | key point + labels | Multiplying two primes is easy. Factoring the product is hard without the key. | p x q easy / n to p and q hard / the private key is the trapdoor | Three labels fit a column beside the trapdoor scene |
| 5 | F | bar | L5 two-column | F3 | key point + labels | In TLS, RSA wraps a key for the server (TLS 1.2 only, no forward secrecy) or signs (certificates, CertificateVerify). | Key transport: TLS 1.2 only / Signature: CertificateVerify / Signature: certificates | Two jobs of one algorithm side by side |
| 6 | F | mini | L2 hero |  | none | none (optional: Each side mixes a private colour into a public one. The eavesdropper sees only the mixtures, not the shared secret.) | none; the scene's own labels | The jars and the bridge need the full width |
| 7 | F | bar | L10 bars | F2 | key point | At 128-bit security ECC needs 256 bits and RSA 3072: a key 12 times smaller. | none; the picture or chart carries its labels | One ratio, two bars, one figure |
| 8 | F | bar | L4 text left |  | key point | Hopping a point along a curve a times is easy. Finding a from the end point is hard. ECDH is DH with this hop. | none; the picture or chart carries its labels | Reverse of slide 6 and 7 so the sides alternate |
| 9 | F | bar | L8 cards | F3 | key point + labels | Only the curve and the key_share size change. | X25519: 32 B / P-256: 65 B / P-384: 97 B | Three named curves, each with one figure |
| 10 | F | bar | L9 grid | F1 | key point + labels | Five ways to agree a key in TLS. Every one rests on a problem that Shor's algorithm solves. | Elliptic curve: X25519, P-256, P-384 / finite field: ffdhe2048, 256 B / RSA transport: no forward secrecy in TLS 1.2 | Five rows fall into three groups; bands show them |
| 11 | F | bar | L7 annotated | F6 | key point + labels | ECDSA and EdDSA sign with the curve hardness ECDH uses: one problem, two jobs. | RSA signature / ECDSA / EdDSA (Ed25519) / ECDH: key exchange only | Each family needs one sentence on its job |
| 12 | F | bar | L10 dumbbell | F5 | key point | Signatures: RSA-2048 256 B, ECDSA P-256 70 to 72 B (derived), Ed25519 64 B. | none; the picture or chart carries its labels | Key and signature are two points per algorithm on one axis |
| 13 | F | mini | L3 scene left |  | none | none (optional: A fresh ephemeral key per session is shredded afterwards, so a stolen long-term key cannot open past sessions.) | none; the scene's own labels | Scene left, three labels on the beats |
| 14 | F | bar | L7 annotated |  | key point + labels | The server's RSA key wraps the session secret, so a later key theft opens it. | 1 round trip: ClientHello to ServerHelloDone / 2 round trip: ClientKeyExchange and Finished / 3 RSA branch: no forward secrecy | The numbered chips already on the scene become notes; same scene as 15 |
| 15 | F | bar | L7 annotated |  | key point + labels | Keys derive after ServerHello, so Certificate and Finished travel encrypted. | 1 ClientHello with key_share / 2 ServerHello with key_share, keys derived / 3 encrypted Certificate and Finished | Same layout as 14 on purpose: one round trip removed on the same bridge |
| 16 | F | bar | L3 scene left |  | key point + labels | Post-quantum swaps hit exactly two spots: key exchange and signing. | Key exchange: key_share / Signing: chain and CertificateVerify | The two lanes fit a column of two cards |
| 17 | F | bar | L4 text left |  | key point | Each certificate is signed by its issuer, so the chain from leaf to root is a chain of signatures. | none; the picture or chart carries its labels | Alternates with 16; the chain is read bottom to top |
| 18 | F | mini | L2 hero |  | none | none (optional: A stolen private key lets an attacker impersonate the server, and the client accepts the signature as proof.) | none; the scene's own labels | The attacker slab needs room on the bridge |
| 19 | T | band | L1 opener + two panels |  | key point + labels | A repeating pattern hides a period that a quantum computer can read. Random data has none. | No structure: no speedup / hidden period: quantum speedup | Section opener; the two panels compare |
| 20 | T | bar | L3 scene left |  | key point + labels | Shor finds the period: the factor for RSA, the exponent for DH and ECDH. | repeating row / machine reads the period r / r gives the factor or the exponent | Zoom scene with three labels |
| 21 | T | bar | L9 grid | F4 | key point + labels | Shor breaks every classical algorithm of slides 10 and 12. Each has a post-quantum replacement. | does this job / Shor solves this problem / replacement | The relation algorithm, job, problem, replacement is a matrix |
| 22 | T | bar | L10 bars | F2 | key point | Grover halves the exponent, parallelism limits it: AES-256, SHA-384 stay safe. | none; the picture or chart carries its labels | Two bars on a log axis with a takeaway |
| 23 | T | bar | L14 big number |  | key point | No such machine exists, but the estimate for factoring RSA-2048 fell from 20 million qubits to under one million. | none; the picture or chart carries its labels | One shrinking number carries the claim |
| 24 | T | bar | L6 timeline |  | key point | An attacker can record encrypted traffic today and decrypt it once a quantum computer exists. Key exchange is the target. | none; the picture or chart carries its labels | A timeline with three marks |
| 25 | T | bar | L4 text left |  | key point | A signature is checked during the handshake, so a recording gives nothing to forge. | none; the picture or chart carries its labels | Scene right after the timeline; sides alternate |
| 26 | T | bar | L6 ladder | F7 | key point + labels | NIST will deprecate quantum-vulnerable public-key algorithms after 2030 and disallow them after 2035. | after 2030: deprecate / after 2035: disallow / high-value systems: key establishment by 31 Dec 2030, signatures by 31 Dec 2031 | Dates in order are a ladder |
| 27 | M | band | L1 opener + L4 |  | key point + labels | A lattice is a regular grid of points; the hard part is the shortest vector between them. | good basis finds the short vector / bad basis winds around / shortest vector | Opener with the lattice scene at full strength |
| 28 | M | bar | L12 process strip |  | key point | Linear equations are easy to solve. Adding small noise makes the secret hard to recover. | none; the picture or chart carries its labels | Three steps in order |
| 29 | M | bar | L5 two-column | F10 | key point + labels | Without noise, three equations give the secret by elimination. With noise, the same equations fail. | no noise: solved / with noise: fails / toy numbers | Same equations, two states |
| 30 | M | bar | L3 scene left |  | key point | Module-LWE: the public key is a polynomial matrix times the secret, plus noise. | none; the picture or chart carries its labels | Scene left; the formula goes in the column |
| 31 | M | bar | L7 annotated |  | key point + labels | The server wraps a secret to the client's key; only the client can open it. | 1 client publishes an open lockbox / 2 server locks a secret inside / 3 client opens it with its private key | Notes replace the captions that were inside the scene |
| 32 | M | bar | L2 hero |  | key point | ML-KEM has three operations: KeyGen, Encaps and Decaps. The encapsulation key is 1184 bytes, the ciphertext 1088 bytes. | none; the picture or chart carries its labels | Three stations across the bridge. The station titles and byte tags are part of the scene and stay in it (accepted) |
| 33 | M | bar | L5 two-column |  | key point | NIST says ML-KEM is believed to be secure. SIKE, once a candidate, broke in about ten minutes on a single core. | none; the picture or chart carries its labels | Believed against broken |
| 34 | S | band | L1 opener + L8 cards | F3 | key point + labels | NIST published ML-KEM for key exchange (FIPS 203) and ML-DSA and SLH-DSA for signatures (FIPS 204, 205). | FIPS 203: ML-KEM, Module-LWE / FIPS 204: ML-DSA, module lattices / FIPS 205: SLH-DSA, hash functions | Opener; three standards are three cards |
| 35 | S | bar | L10 bars | F2 | key point + labels | The X25519MLKEM768 share is 1216 bytes, not 32: about 38 times larger. | X25519 32 B / ML-KEM-768 1184 B / X25519MLKEM768 1216 B | Ratio on a log axis |
| 36 | S | bar | L14 big number |  | key point | ML-KEM costs bandwidth, not computation: about 1 KB per peer instead of 32 bytes, and +4% median handshake latency. | none; the picture or chart carries its labels | The +4% is the number |
| 37 | S | mini | L4 text left |  | none | none (optional: The larger hybrid ClientHello no longer fits one packet. The split explains the latency and why some legacy servers fail.) | none; the scene's own labels | Scene right, sides alternate after the big number |
| 38 | S | bar | L3 scene left |  | key point | The hybrid combines both secrets and stays safe while either half holds. | none; the picture or chart carries its labels | Scene with four labels |
| 39 | S | bar | L5 two-column | F2 | key point + labels | Same job, signatures about 40 times larger: ML-DSA-44 signs with 2420 B where Ed25519 uses 64 B. | Ed25519: 32 B and 64 B / ML-DSA-44: 1312 B and 2420 B / ML-DSA-87: 2592 B and 4627 B | Classical against post-quantum with bars on a shared axis |
| 40 | S | bar | L6 ladder | F7 | key point | SLH-DSA keeps a 32-byte public key, but its signature grows from 7856 to 29792 bytes. | none; the picture or chart carries its labels | Four steps that grow |
| 41 | S | bar | L5 two-column | F3 | key point + labels | ML-DSA is built on module lattices, SLH-DSA on hash functions. ML-DSA-44 has a 1312-byte key, SLH-DSA a 32-byte key. | ML-DSA (FIPS 204): key 1312 B, signature 2420 B / SLH-DSA (FIPS 205): key 32 B, signature 7856 B | Two designs side by side |
| 42 | S | bar | L2 hero |  | key point | Swapping in post-quantum signatures would add about 14 KB to a handshake, which is why authentication lags. | none; the picture or chart carries its labels | Bridge scene with the multiplier callouts |
| 43 | D | band | L1 opener + L3 |  | key point + labels | The client offers a hybrid group; the server selects it or stays classical. | 1 client offers hybrid first / 2 server supports it: hybrid / 3 no support: X25519 | Opener with the negotiation scene |
| 44 | D | bar | L8 cards | F3 | key point | Every major browser offers hybrid key exchange by default: Chrome and Edge from 131, Firefox from 132, Safari from 26. | none; the picture or chart carries its labels | Version numbers as stat cards |
| 45 | D | bar | L7 annotated |  | key point + labels | iOS 26 and macOS Tahoe 26 offer X25519MLKEM768. Some legacy servers fail. | 1 system-wide on / 2 larger ClientHello / 3 legacy server: handshake fails | A flat diagram with three notes |
| 46 | D | bar | L9 grid | F1 | key point + labels | Android 17 has no post-quantum key exchange in its TLS stack. Dart's dart:io never negotiates a hybrid group. | Android: 17 no, 18 reported (dashed) / Apple: iOS 26 yes / Flutter: dart:io no, cronet_http and cupertino_http yes | Rows group by platform; stays a real table, Android 18 dashed |
| 47 | D | bar | L4 text left |  | key point | ALB and NLB policies with PQ in the name offer three hybrid groups, on TLS 1.3 only. | none; the picture or chart carries its labels | Scene right after the grid |
| 48 | D | mini | L2 hero |  | none | none (optional: The console picks a PQ policy. The CLI, CloudFormation and CDK pick a classical one. NLB behaves like ALB.) | none; the scene's own labels | Two doors need the full width |
| 49 | D | bar | L3 scene left |  | key point | OpenSSL 3.5 shipped on 8 April 2025 with ML-KEM, ML-DSA and SLH-DSA. | none; the picture or chart carries its labels | Stack scene with three labels |
| 50 | D | bar | L5 two-column | F8 | key point + labels | Key exchange is post-quantum in browsers today. Public certificates are not: Chrome pursues Merkle Tree Certificates. | key exchange: yes / certificates: no / Chrome plan: Merkle Tree Certificates | Shipping against not shipping, with status pills |
| 51 | Close | bar | L11 keynote |  | key point | Solved, partial, open: the next decade closes the signing gap. | none; the picture or chart carries its labels | The summary rule |
| 52 | Close | bar | L13 paged strip | F9 | key point | Every figure in this deck has a primary source. Press Next to page through the table. | none; the picture or chart carries its labels | Reference slide, four holds |

Layout counts (52): L1 5 (3, 19, 27, 34, 43), L2 6 (1, 6, 18, 32, 42, 48), L3 7 (4, 13, 16, 20, 30, 38, 49), L4 5 (8, 17, 25, 37, 47), L5 6 (5, 29, 33, 39, 41, 50), L6 3 (24, 26, 40), L7 5 (11, 14, 15, 31, 45), L8 2 (9, 44), L9 3 (10, 21, 46), L10 4 (7, 12, 22, 35), L11 1 (51), L12 2 (2, 28), L13 1 (52), L14 2 (23, 36). No layout above 7, and the opener band overlays an L3, L4, L5, L8 body, so the L1 count is the band, not a body. No two neighbours share a layout except 14 and 15 (exception stated). Slides 3, 19, 27, 34, 43 combine the L1 band with a body pattern named in the row.

Counts: text none 6, key point 22, key point plus labels 24; marker bar 41 (slide 2 unlit, 51 and 52 passed), band 5, mini 5, counter only 1 (slide 1). Form choices: slide 5 moves from table to cards, slide 11 and 12 from table to annotated rows and dumbbell. Each key point is at most 25 words; the titles are unchanged.


## Storyboard

Round 1, **accepted** (with these choices: slide 39 split into 39 and 40 for the six-row limit; slide 52, the sources, one slide paged by the presenter in four holds of eight rows; Chrome and Edge stay separate rows on slide 44; the finite-field DHE row added to slide 10, size sourced at build step 1). Covers all 52 slides of the visual outline (look A Journal plate); no slide departs from it. The click order below is the spec for the skeleton and the build; the skeleton snapshots (grey boxes with numbered beat markers) are made at the build step from the same generator and are not part of this round.

### Conventions

| Item | Rule |
|---|---|
| Beats | Beat k is the visual outline's "Click k". Beat 1 is the arrival: Next from the previous slide enters the slide and lands on hold 1, so the slide's main figure is on screen at once. Beat k >= 2 is one Next inside the slide |
| Holds | Hold k = end of beat k plus 0.05 s; beat k+1 starts where hold k landed. Hold times are slide-local seconds; slide length = last hold plus 0.4 s, rounded up to an eighth (click-timing method) |
| Motion s | Authored length of the beat: arrival about 2.4 s (up to 3.2 s on a flight slide), a step 1.0-3.6 s. Live speeds: arrival 1x, step 1.5x |
| Tables | Header and row 1 are the arrival; one further row per click; a column fill (rust or teal) rides with the last row's beat, one idea per beat otherwise. Six rows and five columns at 40 px; slide 52 is the one exception: eight rows per page, four pages, paged by the presenter on four holds |
| Colour | Rust = classical, teal = post-quantum, rust-teal split = hybrid, violet = quantum attacker. Numbered "Fig. N" plate frame, hairline border, caption under the plate on every slide |
| iso scenes | `scripts/iso-kit.mjs` with a shared world module. A camera move is the first motion of its beat; elements the new focus does not need fade in the same beat. A slide that continues a scene starts its camera at the previous slide's final framing (14 to 15, and 31 to 32) |
| Ambient | Only on 14, 15, 32, 37, 43, live layer only (hidden in stills), never in a beat. Every other slide is still after its clicks |
| Exits | Nothing leaves before its hold. Where an outcome is replaced (slide 43 beat 3, 47 beat 2) the old outcome fades as the first motion of the next beat |
| Claim lines | Slides 16, 32, 40, 41, 46 and 48 may set their claim on two lines; content unchanged; in the built deck only 41 and 46 wrap to two |
| Flags | The three sizes first printed without a source (slides 10, 12, 39) are sourced: RSA-2048 256 B and ffdhe2048 256 B sourced, ECDSA P-256 printed "derived" with its arithmetic; the Android 18 row on slide 46 stays "reported" with a dashed border and is named nowhere else (not on slide 51) |

### Totals

| Measure | Value |
|---|---|
| Slides | 52 |
| Holds (beats) | 173 |
| Next presses inside slides (beat 2 and later) | 121 |
| Next presses that enter a slide (slides 2-52) | 51 |
| Next presses through the whole deck | 172 (slide 1 hold 1 is where the deck starts) |
| Sum of slide timeline lengths | about 344 s (not speaking time; speaking time is 67 min) |

#### Storyboard: Opening (slides 1-2)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 1 | Link world: broken padlock | 3 | 7.62 | none | Open on the broken padlock, say the claim, do not explain yet |
| 2 | Agenda text plate | 5 | 7.12 | none | Say what is not covered (no demo, no action list) |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 1 | 1 (arrival) | Fig. 1 plate. Client and server slabs, bridge, locked packet crosses the bridge, padlock closed | 2.4 | 2.45 |
| 1 | 2 | iso: violet quantum-machine billboard rises beside the bridge; padlock opens on RSA, DH, ECC labels (rust) | 3 | 5.5 |
| 1 | 3 | AES label (teal) stays shut, padlock pulses once | 1.6 | 7.15 |
| 2 | 1 (arrival) | Title and row 1 (Foundations) enter | 2.4 | 2.45 |
| 2 | 2 | Row 2 (The quantum threat) | 1 | 3.5 |
| 2 | 3 | Row 3 (New mathematics) | 1 | 4.55 |
| 2 | 4 | Row 4 (Standards and the two cost slides) | 1 | 5.6 |
| 2 | 5 | Row 5 (Deployment today) | 1 | 6.65 |

#### Storyboard: Foundations (slides 3-18)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 3 | Two jobs diagram | 3 | 6 | none | Name both jobs; every later slide is one of the two |
| 4 | Trapdoor | 4 | 9.62 | none | Say 'easy forward, hard back' before the trapdoor |
| 5 | RSA two jobs table | 3 | 5 | none | Roles set up slides 10 and 12 |
| 6 | Paint | 3 | 8.38 | none | The colour is an intuition; the real operation is exponentiation |
| 7 | Key size bars | 3 | 5.62 | none | One number: size ratio |
| 8 | Curve walk | 4 | 9.5 | none | Split from W7: this is the mechanism |
| 9 | Curves table | 3 | 5 | none | Correct the note: curves, not polynomials |
| 10 | Classical key exchange table | 5 | 7.75 | none | Key-exchange half starts here; compare with slide 35 |
| 11 | Signature families table | 4 | 6 | none | Leads to slide 12 |
| 12 | Classical signatures table | 3 | 5.62 | none | Signing half starts here; compare with slide 39 |
| 13 | Key shelf | 3 | 7 | none | The E in ECDHE |
| 14 | TLS 1.2 round trips | 3 | 8 | dashes flow along the bridge (data in motion) | Count flights aloud |
| 15 | TLS 1.3 one round trip | 3 | 8.38 | dashes flow along the bridge | Same bridge as slide 14: one round trip removed |
| 16 | Where algorithms sit in the handshake | 3 | 6.25 | none | Both halves located in the handshake |
| 17 | Certificate chain | 4 | 7.88 | none | Sets up the size cost on slides 39 and 42 |
| 18 | Stolen key impersonation | 3 | 7 | none | The target is the private key |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 3 | 1 (arrival) | Key-exchange box | 2.4 | 2.45 |
| 3 | 2 | Signature box | 1.2 | 3.7 |
| 3 | 3 | Symmetric-key box below, arrow from the key-exchange box | 1.8 | 5.55 |
| 4 | 1 (arrival) | iso: press slab, two prime blocks enter | 2.4 | 2.45 |
| 4 | 2 | Primes merge into one large block, forward arrow | 2.4 | 4.9 |
| 4 | 3 | Reverse arrow hits the block marker (kit block) | 1.8 | 6.75 |
| 4 | 4 | Private key opens the trapdoor, reverse path opens (teal flash) | 2.4 | 9.2 |
| 5 | 1 (arrival) | Header, row 1: key transport (TLS 1.2 only, no forward secrecy) | 2.4 | 2.45 |
| 5 | 2 | Row 2: signature in CertificateVerify | 1 | 3.5 |
| 5 | 3 | Row 3: signature on certificates | 1 | 4.55 |
| 6 | 1 (arrival) | iso: two slabs with colour jars; shared base colour jar on the bridge | 2.4 | 2.45 |
| 6 | 2 | Each side mixes a private colour, jars cross the bridge | 3 | 5.5 |
| 6 | 3 | Each mixes again: same final colour on both slabs; eavesdropper billboard holds the wrong colour | 2.4 | 7.95 |
| 7 | 1 (arrival) | RSA bar (3072 bit) grows; NIST SP 800-57 table static beneath | 2.4 | 2.45 |
| 7 | 2 | ECC bar (256 bit) | 1.6 | 4.1 |
| 7 | 3 | Ratio label | 1 | 5.15 |
| 8 | 1 (arrival) | iso: grid slab with the curve, start point G | 2.4 | 2.45 |
| 8 | 2 | Client hops a times (private a), hop arcs | 2.4 | 4.9 |
| 8 | 3 | Server hops b times (private b) | 2.4 | 7.35 |
| 8 | 4 | Both land on the same point abG, marker pulse | 1.6 | 9 |
| 9 | 1 (arrival) | Header, row X25519 (RFC 7748, 32 B) | 2.4 | 2.45 |
| 9 | 2 | Row P-256 (65 B) | 1 | 3.5 |
| 9 | 3 | Row P-384 (97 B, from the draft) | 1 | 4.55 |
| 10 | 1 (arrival) | Header, row X25519 (ECDH) | 2.4 | 2.45 |
| 10 | 2 | Row P-256 ECDH | 1 | 3.5 |
| 10 | 3 | Row P-384 ECDH | 1 | 4.55 |
| 10 | 4 | Row DHE (finite-field, key_share 256 B) | 1 | 5.6 |
| 10 | 5 | Row RSA transport; Quantum column fills rust down all rows | 1.6 | 7.25 |
| 11 | 1 (arrival) | Header, row RSA | 2.4 | 2.45 |
| 11 | 2 | Row ECDSA | 1 | 3.5 |
| 11 | 3 | Row EdDSA | 1 | 4.55 |
| 11 | 4 | Row DH/ECDH (key exchange only) | 1 | 5.6 |
| 12 | 1 (arrival) | Header, row RSA-2048 (signature 256 B) | 2.4 | 2.45 |
| 12 | 2 | Row ECDSA P-256 (size printed 'derived': 64 B raw, 70-72 B DER) | 1 | 3.5 |
| 12 | 3 | Row Ed25519 (32 B, 64 B); Quantum column fills rust down all rows | 1.6 | 5.15 |
| 13 | 1 (arrival) | iso: shelf slab, three sessions each with its own key; long-term key billboard apart | 2.4 | 2.45 |
| 13 | 2 | Long-term key stolen (rust flash) | 1.6 | 4.1 |
| 13 | 3 | Session keys do not open; shredded keys stay grey | 2.4 | 6.55 |
| 14 | 1 (arrival) | iso Link world: slabs enter, round trip 1 (ClientHello out, ServerHello to ServerHelloDone back) | 3.2 | 3.25 |
| 14 | 2 | Round trip 2 (ClientKeyExchange and Finished out, Finished back) | 3 | 6.3 |
| 14 | 3 | RSA branch glows rust: no forward secrecy | 1.2 | 7.55 |
| 15 | 1 (arrival) | iso Link world, same framing as 14: ClientHello with key_share crosses, key_share chip | 3 | 3.05 |
| 15 | 2 | ServerHello with key_share returns; handshake keys derived, slab glows rust (classical X25519) | 2.4 | 5.5 |
| 15 | 3 | Encrypted Certificate, CertificateVerify, Finished return | 2.4 | 7.95 |
| 16 | 1 (arrival) | iso Link world, two colour lanes above the bridge; lane 1 key_share highlighted, rest dim | 2.4 | 2.45 |
| 16 | 2 | Lane 2: Certificate chain and CertificateVerify highlight, Finished stays dim | 1.6 | 4.1 |
| 16 | 3 | Both lanes on; PQ swap chips pop on the two spots | 1.6 | 5.75 |
| 17 | 1 (arrival) | iso: leaf certificate slab | 2.4 | 2.45 |
| 17 | 2 | Intermediate seal verifies the leaf | 1.6 | 4.1 |
| 17 | 3 | Root (trust store) seals the intermediate | 1.6 | 5.75 |
| 17 | 4 | CertificateVerify seal at the base proves the key | 1.6 | 7.4 |
| 18 | 1 (arrival) | iso Link world: normal path, packets cross | 2.4 | 2.45 |
| 18 | 2 | Attacker slab on the bridge with the stolen-key billboard (rust) | 1.6 | 4.1 |
| 18 | 3 | Client accepts it, packets pass through the attacker | 2.4 | 6.55 |

#### Storyboard: The quantum threat (slides 19-26)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 19 | Quantum speedup panels | 2 | 4.5 | none | Not a faster CPU |
| 20 | Period finder | 3 | 8.38 | none | Say the claim once; slide 21 does the table |
| 21 | What Shor breaks | 5 | 7.75 | none | Split from W14: algorithms mapped one by one |
| 22 | Grover bars | 3 | 5.62 | none | NIST expects little advantage in practice |
| 23 | Qubit estimate morph | 2 | 5.38 | none | No such machine exists today |
| 24 | Harvest now, decrypt later | 3 | 5.75 | none | Bridge to the signature slide; key exchange first |
| 25 | No harvest for signatures | 3 | 6.62 | none | Correct the note: HNDL is a key-exchange threat |
| 26 | NIST schedule table | 3 | 5 | none | The note says October 2026, but the final report is the source |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 19 | 1 (arrival) | Random-bars panel, no-speedup mark | 2.4 | 2.45 |
| 19 | 2 | Periodic-bars panel, period marked | 1.6 | 4.1 |
| 20 | 1 (arrival) | iso: row of equal slabs, the values | 2.4 | 2.45 |
| 20 | 2 | Camera zooms on the repeating pattern; violet machine reads the period r | 3 | 5.5 |
| 20 | 3 | r becomes the factor (RSA) and the exponent (DH, ECDH) | 2.4 | 7.95 |
| 21 | 1 (arrival) | Header, row RSA | 2.4 | 2.45 |
| 21 | 2 | Row ECDH | 1 | 3.5 |
| 21 | 3 | Row ECDSA | 1 | 4.55 |
| 21 | 4 | Row EdDSA | 1 | 5.6 |
| 21 | 5 | Row DH; Replacement column fills teal | 1.6 | 7.25 |
| 22 | 1 (arrival) | Classical key-space bar (log scale) | 2.4 | 2.45 |
| 22 | 2 | Grover bar, halved; parallelism note | 1.6 | 4.1 |
| 22 | 3 | AES-256 label stays teal | 1 | 5.15 |
| 23 | 1 (arrival) | 2019 bar (20 million qubits, 8 hours) | 2.4 | 2.45 |
| 23 | 2 | Same bar morphs into the 2025 bar (under 1 million, under a week) | 2.4 | 4.9 |
| 24 | 1 (arrival) | Timeline mark 1: record today | 2.4 | 2.45 |
| 24 | 2 | Mark 2: store | 1.2 | 3.7 |
| 24 | 3 | Mark 3: decrypt later; claim line enters | 1.6 | 5.35 |
| 25 | 1 (arrival) | iso Link world: recorded handshake (ghost packet) in a vault | 2.4 | 2.45 |
| 25 | 2 | Years later: attacker holds only the recording, no key | 2 | 4.5 |
| 25 | 3 | Authentication can follow later (caption lands) | 1.6 | 6.15 |
| 26 | 1 (arrival) | Header, row: after 2030 deprecate | 2.4 | 2.45 |
| 26 | 2 | Row: after 2035 disallow | 1 | 3.5 |
| 26 | 3 | Row: high value assets, key establishment 31 Dec 2030, signatures 31 Dec 2031 | 1 | 4.55 |

#### Storyboard: New mathematics (slides 27-33)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 27 | Lattice | 3 | 7.62 | none | Two dimensions are an analogy, real lattices have hundreds |
| 28 | Learning with errors | 3 | 5.75 | none | Without noise, Gaussian elimination solves it; the note names e only on beat 2 |
| 29 | Toy LWE table | 2 | 4.5 | none | Split from W21 so the toy example stands alone |
| 30 | Ring matrix | 3 | 7.38 | none | Polynomials belong to ML-KEM, not to X25519 or P-384 |
| 31 | KEM lockbox | 3 | 8.38 | none | Not a two-way mix, one-way wrap |
| 32 | ML-KEM operations | 3 | 6.62 | byte counters tick on the bridge (data in motion) | Three operations carry their sizes |
| 33 | PQ security is a belief | 3 | 5.75 | none | RSA also rests on an assumption |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 27 | 1 (arrival) | iso: tilted slab, point grid appears | 2.4 | 2.45 |
| 27 | 2 | Two basis vectors (basis bridges) | 1.6 | 4.1 |
| 27 | 3 | Camera pushes in: good basis finds the short vector, bad basis winds around | 3 | 7.15 |
| 28 | 1 (arrival) | Equations s*a = b, exact and solvable | 2.4 | 2.45 |
| 28 | 2 | Noise e added to each equation | 1.6 | 4.1 |
| 28 | 3 | The secret is hidden (s blurs out) | 1.2 | 5.35 |
| 29 | 1 (arrival) | Table labelled 'toy example' with three tiny equations; 'Without noise' column solved | 2.4 | 2.45 |
| 29 | 2 | 'With noise' column fills; solution fails | 1.6 | 4.1 |
| 30 | 1 (arrival) | iso: one polynomial as a row of blocks (height = coefficient) | 2.4 | 2.45 |
| 30 | 2 | Matrix of polynomials | 2 | 4.5 |
| 30 | 3 | Public key = matrix times secret plus noise | 2.4 | 6.95 |
| 31 | 1 (arrival) | iso: client slab publishes the open lockbox (public key) | 2.4 | 2.45 |
| 31 | 2 | Server drops a secret in and locks it (ciphertext), box returns | 2.4 | 4.9 |
| 31 | 3 | Client opens it with the private key; camera on the lockbox | 3 | 7.95 |
| 32 | 1 (arrival) | iso Lockbox: KeyGen station (client), counter 1184 B | 2.4 | 2.45 |
| 32 | 2 | Encaps station (server), counter 1088 B | 2 | 4.5 |
| 32 | 3 | Decaps station (client) | 1.6 | 6.15 |
| 33 | 1 (arrival) | ML-KEM column: NIST 'believed to be secure' | 2.4 | 2.45 |
| 33 | 2 | SIKE column with the break mark (broken in 2022, about ten minutes on a single core) | 1.6 | 4.1 |
| 33 | 3 | Hybrid hedge pointer to slide 38 | 1.2 | 5.35 |

#### Storyboard: Standards and the two cost slides (slides 34-42)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 34 | Three NIST standards table | 3 | 5 | none | Key-exchange and signing lists start here |
| 35 | Key exchange sizes table | 6 | 8.12 | none | Where they sit: key_share, slide 16 |
| 36 | Bandwidth chart | 3 | 5.75 | none | The cost is size |
| 37 | Packet split | 2 | 5.38 | both packets cross in a loop (data in motion) | The packet split explains both costs |
| 38 | Hybrid combiner | 4 | 7.88 | none | A hedge against both failures |
| 39 | Signing sizes: classical against lattice | 6 | 8.12 | none | Where: CertificateVerify and every chain certificate, slide 16 |
| 40 | Signing sizes: hash-based | 4 | 6 | none | Split from slide 39 (row limit); the hash-based family has the largest signatures |
| 41 | ML-DSA against SLH-DSA | 2 | 4.12 | none | Split from W25: the signing pair needs its own comparison |
| 42 | Signature cost on the bridge | 4 | 8.62 | none | Why signatures wait |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 34 | 1 (arrival) | Header, row FIPS 203 ML-KEM | 2.4 | 2.45 |
| 34 | 2 | Row FIPS 204 ML-DSA | 1 | 3.5 |
| 34 | 3 | Row FIPS 205 SLH-DSA | 1 | 4.55 |
| 35 | 1 (arrival) | Header, row X25519 (32 B) | 2.4 | 2.45 |
| 35 | 2 | Row P-256 (65 B) | 1 | 3.5 |
| 35 | 3 | Row ML-KEM-768 (1184 / 1088 B), teal fill | 1 | 4.55 |
| 35 | 4 | Row X25519MLKEM768 (1216 / 1120 B), split fill | 1 | 5.6 |
| 35 | 5 | Row SecP256r1MLKEM768 (1249 / 1153 B) | 1 | 6.65 |
| 35 | 6 | Row SecP384r1MLKEM1024 (1665 B client) | 1 | 7.7 |
| 36 | 1 (arrival) | X25519 bar (32 B) | 2.4 | 2.45 |
| 36 | 2 | ML-KEM bar (about 1 KB) | 1.6 | 4.1 |
| 36 | 3 | +4% median handshake latency figure | 1.2 | 5.35 |
| 37 | 1 (arrival) | iso: classical ClientHello as one slab crosses the bridge | 2.4 | 2.45 |
| 37 | 2 | Hybrid ClientHello slab breaks into two slabs that cross | 2.4 | 4.9 |
| 38 | 1 (arrival) | iso: X25519 pipe (rust) fills | 2.4 | 2.45 |
| 38 | 2 | ML-KEM pipe (teal) fills | 1.6 | 4.1 |
| 38 | 3 | Combiner block emits one key (split colour) | 1.6 | 5.75 |
| 38 | 4 | One pipe breaks (flash); the key stays | 1.6 | 7.4 |
| 39 | 1 (arrival) | Header, row Ed25519 (32 B, 64 B) | 2.4 | 2.45 |
| 39 | 2 | Row ECDSA P-256 (derived: 64 B raw, 70-72 B DER) | 1 | 3.5 |
| 39 | 3 | Row RSA-2048 (256 B) | 1 | 4.55 |
| 39 | 4 | Row ML-DSA-44 (1312 B, 2420 B) | 1 | 5.6 |
| 39 | 5 | Row ML-DSA-65 (1952 B, 3309 B) | 1 | 6.65 |
| 39 | 6 | Row ML-DSA-87 (2592 B, 4627 B) | 1 | 7.7 |
| 40 | 1 (arrival) | Header, row Ed25519 (32 B, 64 B), the classical reference | 2.4 | 2.45 |
| 40 | 2 | Row SLH-DSA-128s (32 B, 7856 B) | 1 | 3.5 |
| 40 | 3 | Row SLH-DSA-128f (32 B, 17088 B) | 1 | 4.55 |
| 40 | 4 | Row SLH-DSA-256s (64 B, 29792 B) | 1 | 5.6 |
| 41 | 1 (arrival) | Header, row ML-DSA (FIPS 204, module-lattice, 1312 B key, 2420 B signature for ML-DSA-44) | 2.4 | 2.45 |
| 41 | 2 | Row SLH-DSA (FIPS 205, stateless hash-based, 32 B key, 7856 B signature) | 1.2 | 3.7 |
| 42 | 1 (arrival) | iso Link world: classical handshake load bar on the bridge | 2.4 | 2.45 |
| 42 | 2 | ML-DSA about 40 times the ECDSA size | 1.6 | 4.1 |
| 42 | 3 | About +14 KB added | 1.6 | 5.75 |
| 42 | 4 | Chain of slide 17 shown as the multiplier | 2.4 | 8.2 |

#### Storyboard: Deployment today (slides 43-50)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 43 | Negotiation | 3 | 7 | dashes flow along the bridge | The negotiation is silent |
| 44 | Browser defaults table | 4 | 6 | none | Browsers are ready |
| 45 | Apple and legacy servers | 2 | 4.5 | none | Middlebox bugs |
| 46 | Mobile clients table | 5 | 7.75 | none | Say 'reported', never 'stated'; the note's claim for Flutter is corrected |
| 47 | ALB listener | 3 | 6.62 | none | Policies, not a switch |
| 48 | Defaults by tool | 3 | 6.62 | none | Split from W32: defaults are the operational fact |
| 49 | TLS library stack | 3 | 6.25 | none | Correct the note: 22.04, not 22.4 |
| 50 | Public certificates table | 3 | 5 | none | Authentication is the open problem |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 43 | 1 (arrival) | iso Link world: client offers a group list, hybrid first | 2.4 | 2.45 |
| 43 | 2 | Server supports it, hybrid chosen (teal) | 2 | 4.5 |
| 43 | 3 | Alternative: server does not, fallback X25519 (rust); beat-2 outcome fades first | 2 | 6.55 |
| 44 | 1 (arrival) | Header, row Chrome 131+ | 2.4 | 2.45 |
| 44 | 2 | Row Edge 131+ | 1 | 3.5 |
| 44 | 3 | Row Firefox 132+ (desktop) | 1 | 4.55 |
| 44 | 4 | Row Safari 26+ | 1 | 5.6 |
| 45 | 1 (arrival) | iOS and macOS box, system-wide on | 2.4 | 2.45 |
| 45 | 2 | Failed handshake on the legacy server | 1.6 | 4.1 |
| 46 | 1 (arrival) | Header, row Android 17 (ML-DSA in Verified Boot, no PQ TLS) | 2.4 | 2.45 |
| 46 | 2 | Row iOS 26 (supported) | 1 | 3.5 |
| 46 | 3 | Row Flutter dart:io (no) | 1 | 4.55 |
| 46 | 4 | Row cronet_http and cupertino_http (yes) | 1 | 5.6 |
| 46 | 5 | Row Android 18, dashed border: 'reported by press (Android Authority, 14 Dec 2026, firmware code in Beta 1); not stated in Android documentation' | 1.6 | 7.25 |
| 47 | 1 (arrival) | iso Listener: client with TLS 1.3 reaches hybrid, dial on PQ | 2.4 | 2.45 |
| 47 | 2 | TLS 1.2 client gets classical, dial moves | 2 | 4.5 |
| 47 | 3 | Groups listed on the dial (three hybrid groups) | 1.6 | 6.15 |
| 48 | 1 (arrival) | iso Listener, two doors: console leads to ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09 (teal) | 2.4 | 2.45 |
| 48 | 2 | CLI, CloudFormation, CDK lead to ELBSecurityPolicy-2016-08 (rust) | 2 | 4.5 |
| 48 | 3 | NLB mirrors ALB | 1.6 | 6.15 |
| 49 | 1 (arrival) | iso Stack: app, TLS library, OS slabs | 2.4 | 2.45 |
| 49 | 2 | Ubuntu 22.04 = OpenSSL 3.0.2, 24.04 = 3.0.13 | 1.6 | 4.1 |
| 49 | 3 | OpenSSL 3.5.0 (8 April 2025) with ML-KEM, ML-DSA, SLH-DSA | 1.6 | 5.75 |
| 50 | 1 (arrival) | Header, row key exchange (yes) | 2.4 | 2.45 |
| 50 | 2 | Row certificates (no) | 1 | 3.5 |
| 50 | 3 | Row Chrome plan (Merkle Tree Certificates) | 1 | 4.55 |

#### Storyboard: Close and sources (slides 51-52)

| # | Slide | Beats | Length s | Ambient (live layer only) | Notes hook |
|---|---|---|---|---|---|
| 51 | Closing keynote board | 3 | 6.25 | none | One glance closes the talk; the board names no Android 18 claim |
| 52 | Sources | 4 | 6 | none | Shown during questions; the presenter pages four times |

| Slide | Beat | At rest, then on click | Motion s | Hold s |
|---|---|---|---|---|
| 51 | 1 (arrival) | Board frame, group 'solved' tiles enter | 2.4 | 2.45 |
| 51 | 2 | Group 'partial' tiles | 1.6 | 4.1 |
| 51 | 3 | Group 'open' tiles | 1.6 | 5.75 |
| 52 | 1 (arrival) | Verified facts table, page 1 of 4: header and rows 1-8 | 2.4 | 2.45 |
| 52 | 2 | Page 2 of 4: rows 9-16 | 1 | 3.5 |
| 52 | 3 | Page 3 of 4: rows 17-24 | 1 | 4.55 |
| 52 | 4 | Page 4 of 4: the remaining rows | 1 | 5.6 |

#### Storyboard: iso scene camera and hand-offs

| Scene | Slides | Camera by beat | Hand-off |
|---|---|---|---|
| Link world | 1, 14, 15, 16, 18, 25, 42, 43 | Wide shot on every slide; no zoom. Shared world module fixes slab, bridge and packet positions | 14 to 15: same framing, so one round trip visibly replaces two. 15 to 16: lanes added above the same bridge |
| Trapdoor | 4 | Wide | none |
| Paint | 6 | Wide; jars move by screen offset | none |
| Curve walk | 8 | Wide; hops are arcs, no camera | none |
| Key shelf | 13 | Wide | none |
| Chain | 17 | Wide | none |
| Period finder | 20 | Beat 2 zooms on the repeating pattern; beat 3 keeps that framing | none |
| Lattice | 27 | Beat 3 pushes in on the grid | none |
| Ring matrix | 30 | Wide | none |
| Lockbox | 31, 32 | 31 beat 3 ends on the lockbox; 32 starts at that framing (shared world module) and shows its three stations | 31 to 32 |
| Packet split | 37 | Wide | none |
| Combiner | 38 | Wide | none |
| Listener | 47, 48 | 47 wide; 48 starts at the 47 framing and shows the two doors | 47 to 48 |
| Stack | 49 | Wide | none |

#### Storyboard: table reveal order

| Slide | Row order (one per beat after the arrival row) | Column fill |
|---|---|---|
| 5 | key transport, signature in CertificateVerify, signature on certificates | none |
| 9 | X25519, P-256, P-384 | none |
| 10 | X25519, P-256, P-384, DHE (finite-field), RSA transport | Quantum column rust on beat 5 |
| 11 | RSA, ECDSA, EdDSA, DH/ECDH | none |
| 12 | RSA-2048, ECDSA P-256, Ed25519 | Quantum column rust on beat 3 |
| 21 | RSA, ECDH, ECDSA, EdDSA, DH | Replacement column teal on beat 5 |
| 26 | after 2030, after 2035, high value assets | none |
| 29 | three equations arrive together; columns: Without noise, With noise | With-noise column on beat 2 |
| 34 | FIPS 203, 204, 205 | none |
| 35 | X25519, P-256, ML-KEM-768, X25519MLKEM768, SecP256r1MLKEM768, SecP384r1MLKEM1024 | row fill teal, rust or split by type, with its row |
| 39 | Ed25519, ECDSA P-256, RSA-2048, ML-DSA-44, ML-DSA-65, ML-DSA-87 | row fill by type, with its row |
| 40 | Ed25519 (reference), SLH-DSA-128s, SLH-DSA-128f, SLH-DSA-256s | row fill by type, with its row |
| 41 | ML-DSA, SLH-DSA | none |
| 44 | Chrome, Edge, Firefox, Safari | none |
| 46 | Android 17, iOS 26, Flutter dart:io, cronet_http and cupertino_http, Android 18 (reported, dashed) | none |
| 50 | key exchange, certificates, Chrome plan | none |
| 52 | four pages of eight rows (Verified facts), one page per beat | none |

#### Storyboard: open points for the build

| # | Point | Where |
|---|---|---|
| 1 | Check Source Serif 4, Source Sans 3 and JetBrains Mono against the HyperFrames font list; pick the nearest listed face if any is missing, and record it in the look decision | All slides |
| 2 | Sizes resolved at build step 1: RSA-2048 signature 256 B (RFC 8017 8.2.1), ffdhe2048 key share 256 B (RFC 7919 A.1, RFC 8446 4.2.8.1), ECDSA P-256 "derived" (64 B raw, 70-72 B DER; RFC 3279 2.2.3, RFC 6979 A.2.5) | 10, 12, 39 |
| 3 | The Chain register says "seals appear from the root down" while the slide 17 beats start from the leaf; the storyboard follows the slide beats | 17 |
| 4 | Android 18 stays "reported"; confirm the wording on the slide with a second source if Android documentation changes before the talk | 46 |
| 5 | Search the registry for ready-made table and chart blocks before hand-building any named visual | Build |
| 6 | After the build: timing audit and click walk, then the hold snapshots at each hold for the skeleton contact sheet | Build |

## Outline rounds

| Round | Change | Status |
|---|---|---|
| 1 | First full outline, 22 slides | Decision: keep angle 5, research deeper, do not follow the note's order, expand every part |
| 2 | Researched and rebuilt, 35 slides, 11 facts verified | **Accepted** 2026-12-21, 60-70 min |
| Visual 1 | Visual and motion outline, 51 slides (16 added by splitting or new depth, none merged), 67 min, three signature directions (A recommended) | **Accepted** 2026-12-22: 51 slides, 67 min, look A Journal plate (later set aside for a neutral look); slide 39 later split by Storyboard 1, now 52 slides |
| Storyboard 1 | Click-order storyboard for all 52 slides: 173 holds, 121 clicks inside slides, camera and table reveal order, open points for the build | **Accepted** (with these choices: slide 39 split into 39 and 40, slide 52 paged in four holds, Chrome and Edge separate rows on slide 44, DHE row on slide 10) |
| Visual 2 | Neutral look directions: three directions B Ledger, C Cards, D Console with colour tables, contrast and colour-blind checks, isometric rendering styles, restyle impact, colour and type base chosen | Look B adopted as the colour and type base; look A set aside as too niche; content, order and 173 holds unchanged |
| Visual 3 | Layout system: 14 layouts, five-segment section bar, section openers as bands on 3, 19, 27, 34, 43 (no added slide or hold), per-slide text level, 9 academic forms, mapping of 52 slides | Adopted (look B as colour and type base; the single shared frame replaced; principles, not rules) |
