# Post-quantum TLS

A 67-minute talk for technical colleagues on why quantum computers break the public-key half of TLS and what replaces it. 52 slides, in English, built as one HyperFrames deck with slide-motions (white and slate, one blue accent, Inter only).

The talk follows the subject's own logic: what public-key cryptography does in TLS, what Shor's algorithm breaks, the lattice mathematics behind ML-KEM, the NIST standards and their cost, and what ships today.

## Run it

Requirements: Node.js 22 or later, and Chrome or Edge (set `HYPERFRAMES_BROWSER_PATH` to its executable if `check` cannot find it).

```
pnpm install        # npm install works too
pnpm run present    # serves the deck and prints the URL
```

Open the printed URL, then click Present or press P to open the audience tab. Navigate with the arrow keys or the Prev and Next buttons; each slide builds up over several clicks (173 in total).

## Slides

Each image is the last state of the slide. Sections follow the time budget of the talk.

### Opening (slides 1-2)

The title slide and the agenda.

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s01.webp" width="320" loading="lazy" alt="Slide 1: A large enough quantum computer breaks every public-key algorithm TLS uses today"><br><sub><b>1.</b> A large enough quantum computer breaks every public-key algorithm TLS uses today</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s02.webp" width="320" loading="lazy" alt="Slide 2: The talk moves from the mathematics of TLS to what is deployed today"><br><sub><b>2.</b> The talk moves from the mathematics of TLS to what is deployed today</sub></td>
<td></td>
</tr>
</table>

### Foundations: classical TLS (slides 3-18)

How RSA, Diffie-Hellman, elliptic curves and signatures work in TLS 1.2 and 1.3.

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s03.webp" width="320" loading="lazy" alt="Slide 3: Public-key cryptography solves the two problems symmetric keys cannot: agreeing a key and proving identity"><br><sub><b>3.</b> Public-key cryptography solves the two problems symmetric keys cannot: agreeing a key and proving identity</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s04.webp" width="320" loading="lazy" alt="Slide 4: RSA is secure only while factoring a product of two large primes stays hard"><br><sub><b>4.</b> RSA is secure only while factoring a product of two large primes stays hard</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s05.webp" width="320" loading="lazy" alt="Slide 5: RSA does two jobs in TLS"><br><sub><b>5.</b> RSA does two jobs in TLS</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s06.webp" width="320" loading="lazy" alt="Slide 6: Diffie-Hellman lets two strangers agree a secret in public, protected by the discrete logarithm"><br><sub><b>6.</b> Diffie-Hellman lets two strangers agree a secret in public, protected by the discrete logarithm</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s07.webp" width="320" loading="lazy" alt="Slide 7: Elliptic curves give the same hardness with far smaller keys"><br><sub><b>7.</b> Elliptic curves give the same hardness with far smaller keys</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s08.webp" width="320" loading="lazy" alt="Slide 8: Scalar multiplication is one-way on a curve"><br><sub><b>8.</b> Scalar multiplication is one-way on a curve</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s09.webp" width="320" loading="lazy" alt="Slide 9: X25519, P-256 and P-384 are one algorithm, ECDH, on three curves"><br><sub><b>9.</b> X25519, P-256 and P-384 are one algorithm, ECDH, on three curves</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s10.webp" width="320" loading="lazy" alt="Slide 10: Classical key exchange in TLS"><br><sub><b>10.</b> Classical key exchange in TLS</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s11.webp" width="320" loading="lazy" alt="Slide 11: ECDSA and EdDSA sign with the same curve hardness that ECDH uses to agree keys"><br><sub><b>11.</b> ECDSA and EdDSA sign with the same curve hardness that ECDH uses to agree keys</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s12.webp" width="320" loading="lazy" alt="Slide 12: Classical signatures in TLS"><br><sub><b>12.</b> Classical signatures in TLS</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s13.webp" width="320" loading="lazy" alt="Slide 13: Ephemeral keys give forward secrecy: a stolen long-term key cannot open past sessions"><br><sub><b>13.</b> Ephemeral keys give forward secrecy: a stolen long-term key cannot open past sessions</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s14.webp" width="320" loading="lazy" alt="Slide 14: TLS 1.2 takes two round trips and still allows RSA key transport without forward secrecy"><br><sub><b>14.</b> TLS 1.2 takes two round trips and still allows RSA key transport without forward secrecy</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s15.webp" width="320" loading="lazy" alt="Slide 15: TLS 1.3 sends the key share in its first message and finishes in one round trip"><br><sub><b>15.</b> TLS 1.3 sends the key share in its first message and finishes in one round trip</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s16.webp" width="320" loading="lazy" alt="Slide 16: Where each algorithm sits in the TLS 1.3 handshake"><br><sub><b>16.</b> Where each algorithm sits in the TLS 1.3 handshake</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s17.webp" width="320" loading="lazy" alt="Slide 17: A certificate chain is a chain of signatures"><br><sub><b>17.</b> A certificate chain is a chain of signatures</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s18.webp" width="320" loading="lazy" alt="Slide 18: The certificate signature is the server's whole proof of identity, so its private key is the target"><br><sub><b>18.</b> The certificate signature is the server's whole proof of identity, so its private key is the target</sub></td>
<td></td>
<td></td>
</tr>
</table>

<details>
<summary><b>The quantum threat (slides 19-26)</b>: What Shor's and Grover's algorithms break, and when it matters.</summary>

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s19.webp" width="320" loading="lazy" alt="Slide 19: Quantum computers do not speed up everything, only problems with hidden periodic structure"><br><sub><b>19.</b> Quantum computers do not speed up everything, only problems with hidden periodic structure</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s20.webp" width="320" loading="lazy" alt="Slide 20: Shor's algorithm finds that period, which breaks factoring and discrete logs at once"><br><sub><b>20.</b> Shor's algorithm finds that period, which breaks factoring and discrete logs at once</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s21.webp" width="320" loading="lazy" alt="Slide 21: What Shor breaks in TLS"><br><sub><b>21.</b> What Shor breaks in TLS</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s22.webp" width="320" loading="lazy" alt="Slide 22: Grover gives only a square-root speedup, so AES-256 and SHA-384 remain safe"><br><sub><b>22.</b> Grover gives only a square-root speedup, so AES-256 and SHA-384 remain safe</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s23.webp" width="320" loading="lazy" alt="Slide 23: No cryptographically relevant quantum computer exists, but the estimated qubit count keeps falling"><br><sub><b>23.</b> No cryptographically relevant quantum computer exists, but the estimated qubit count keeps falling</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s24.webp" width="320" loading="lazy" alt="Slide 24: Traffic recorded today can be decrypted once one exists, so key exchange is urgent now"><br><sub><b>24.</b> Traffic recorded today can be decrypted once one exists, so key exchange is urgent now</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s25.webp" width="320" loading="lazy" alt="Slide 25: A recorded handshake cannot be impersonated after the fact, so authentication can follow later"><br><sub><b>25.</b> A recorded handshake cannot be impersonated after the fact, so authentication can follow later</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s26.webp" width="320" loading="lazy" alt="Slide 26: NIST plans to retire quantum-vulnerable public-key algorithms within a decade"><br><sub><b>26.</b> NIST plans to retire quantum-vulnerable public-key algorithms within a decade</sub></td>
<td></td>
</tr>
</table>

</details>

<details>
<summary><b>New mathematics (slides 27-33)</b>: Lattices, learning with errors and ML-KEM.</summary>

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s27.webp" width="320" loading="lazy" alt="Slide 27: A lattice is a grid in hundreds of dimensions where finding the shortest vector is hard even for quantum computers"><br><sub><b>27.</b> A lattice is a grid in hundreds of dimensions where finding the shortest vector is hard even for quantum computers</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s28.webp" width="320" loading="lazy" alt="Slide 28: Learning with errors hides a secret by adding small noise to easy linear equations"><br><sub><b>28.</b> Learning with errors hides a secret by adding small noise to easy linear equations</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s29.webp" width="320" loading="lazy" alt="Slide 29: A toy LWE example"><br><sub><b>29.</b> A toy LWE example</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s30.webp" width="320" loading="lazy" alt="Slide 30: Module-LWE works over polynomial rings, which is where polynomials actually enter post-quantum crypto"><br><sub><b>30.</b> Module-LWE works over polynomial rings, which is where polynomials actually enter post-quantum crypto</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s31.webp" width="320" loading="lazy" alt="Slide 31: A KEM is not Diffie-Hellman: one side encapsulates a secret to the other's public key"><br><sub><b>31.</b> A KEM is not Diffie-Hellman: one side encapsulates a secret to the other's public key</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s32.webp" width="320" loading="lazy" alt="Slide 32: ML-KEM: KeyGen, Encaps, Decaps and their sizes"><br><sub><b>32.</b> ML-KEM: KeyGen, Encaps, Decaps and their sizes</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s33.webp" width="320" loading="lazy" alt="Slide 33: Post-quantum security is a belief backed by analysis, and SIKE's 2022 break shows why that matters"><br><sub><b>33.</b> Post-quantum security is a belief backed by analysis, and SIKE's 2022 break shows why that matters</sub></td>
<td></td>
<td></td>
</tr>
</table>

</details>

<details>
<summary><b>Standards and the two cost slides (slides 34-42)</b>: The NIST standards and what post-quantum keys and signatures cost.</summary>

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s34.webp" width="320" loading="lazy" alt="Slide 34: NIST standardized ML-KEM for key exchange and ML-DSA and SLH-DSA for signatures in August 2024"><br><sub><b>34.</b> NIST standardized ML-KEM for key exchange and ML-DSA and SLH-DSA for signatures in August 2024</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s35.webp" width="320" loading="lazy" alt="Slide 35: Key exchange: classical against post-quantum"><br><sub><b>35.</b> Key exchange: classical against post-quantum</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s36.webp" width="320" loading="lazy" alt="Slide 36: ML-KEM costs bandwidth, not computation: about 1 KB per peer against 32 bytes"><br><sub><b>36.</b> ML-KEM costs bandwidth, not computation: about 1 KB per peer against 32 bytes</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s37.webp" width="320" loading="lazy" alt="Slide 37: A larger ClientHello splits into two packets"><br><sub><b>37.</b> A larger ClientHello splits into two packets</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s38.webp" width="320" loading="lazy" alt="Slide 38: Hybrid X25519MLKEM768 combines both secrets and stays safe while either half holds"><br><sub><b>38.</b> Hybrid X25519MLKEM768 combines both secrets and stays safe while either half holds</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s39.webp" width="320" loading="lazy" alt="Slide 39: Signing: classical against lattice-based post-quantum"><br><sub><b>39.</b> Signing: classical against lattice-based post-quantum</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s40.webp" width="320" loading="lazy" alt="Slide 40: Signing: hash-based post-quantum against the classical reference"><br><sub><b>40.</b> Signing: hash-based post-quantum against the classical reference</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s41.webp" width="320" loading="lazy" alt="Slide 41: ML-DSA and SLH-DSA are different designs"><br><sub><b>41.</b> ML-DSA and SLH-DSA are different designs</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s42.webp" width="320" loading="lazy" alt="Slide 42: Post-quantum signatures are about 40 times larger and would add about 14 KB to every handshake"><br><sub><b>42.</b> Post-quantum signatures are about 40 times larger and would add about 14 KB to every handshake</sub></td>
</tr>
</table>

</details>

<details>
<summary><b>Deployment today (slides 43-50)</b>: Browsers, Apple, Android, AWS load balancers and OpenSSL.</summary>

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s43.webp" width="320" loading="lazy" alt="Slide 43: A post-quantum handshake happens only when the client offers it and the server selects it"><br><sub><b>43.</b> A post-quantum handshake happens only when the client offers it and the server selects it</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s44.webp" width="320" loading="lazy" alt="Slide 44: Every major browser already offers hybrid key exchange by default"><br><sub><b>44.</b> Every major browser already offers hybrid key exchange by default</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s45.webp" width="320" loading="lazy" alt="Slide 45: Apple turned it on system-wide in iOS 26, and large ClientHellos break some legacy servers"><br><sub><b>45.</b> Apple turned it on system-wide in iOS 26, and large ClientHellos break some legacy servers</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s46.webp" width="320" loading="lazy" alt="Slide 46: Mobile clients: Android and Flutter"><br><sub><b>46.</b> Mobile clients: Android and Flutter</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s47.webp" width="320" loading="lazy" alt="Slide 47: ALB and NLB policies with PQ in the name"><br><sub><b>47.</b> ALB and NLB policies with PQ in the name</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s48.webp" width="320" loading="lazy" alt="Slide 48: The default depends on the tool"><br><sub><b>48.</b> The default depends on the tool</sub></td>
</tr>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s49.webp" width="320" loading="lazy" alt="Slide 49: A server's TLS library decides its readiness: OpenSSL 3.5 has ML-KEM, Ubuntu 22.04 and 24.04 ship 3.0"><br><sub><b>49.</b> A server's TLS library decides its readiness: OpenSSL 3.5 has ML-KEM, Ubuntu 22.04 and 24.04 ship 3.0</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s50.webp" width="320" loading="lazy" alt="Slide 50: Public certificates stay classical: no root store accepts post-quantum certificates yet"><br><sub><b>50.</b> Public certificates stay classical: no root store accepts post-quantum certificates yet</sub></td>
<td></td>
</tr>
</table>

</details>

<details>
<summary><b>Close and sources (slides 51-52)</b>: The summary board and the source table.</summary>

<table>
<tr>
<td valign="top" width="33%"><img src="docs/screens/s51.webp" width="320" loading="lazy" alt="Slide 51: Key exchange is solved and shipping; authentication is the open problem of the next decade"><br><sub><b>51.</b> Key exchange is solved and shipping; authentication is the open problem of the next decade</sub></td>
<td valign="top" width="33%"><img src="docs/screens/s52.webp" width="320" loading="lazy" alt="Slide 52: Sources"><br><sub><b>52.</b> Sources</sub></td>
<td></td>
</tr>
</table>

</details>

## Repository layout

| Path | Contents |
|---|---|
| `content/` | The words: [outline.md](content/outline.md) with the verified facts, sources and the mapping of the 52 slides |
| `slide/` | The deck: generated `index.html`, `src/NN/` one folder per slide, `assets/` |
| `engine/skill/` | Audit and walk tools copied unchanged from the slide-motions skill |
| `engine/deck/` | This deck's generator |
| `docs/screens/` | The WebP screenshots shown above |

Edit `content/` and `slide/src/`, never the generated `slide/index.html`. Layout library: `slide/src/layouts.mjs` and `layout.css`; the per-slide files and layouts are described in [slide/src/README.md](slide/src/README.md).

## Commands

```
pnpm run derive        # measure holds from the beats, write slide/src/NN/holds.json and slide/index.html
pnpm run build         # rebuild slide/index.html from slide/src and content/outline.md
pnpm run check         # hyperframes check slide --json
pnpm run audit:timing  # click-timing audit
pnpm run audit:layout  # title, header gap, footer, alignment
pnpm run present       # hyperframes present slide
pnpm run walk          # click walk on the presented deck
```

## Sharing the screen

In Google Meet share the audience tab. In Zoom drag the audience tab into its own window and share that.
