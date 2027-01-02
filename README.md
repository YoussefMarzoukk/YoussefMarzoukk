<p align="center">
  <a href="https://youssefmarzoukk.github.io/YoussefMarzoukk/#map" title="Explore the interactive galaxy">
    <picture>
      <source media="(max-width: 680px)" srcset="https://youssefmarzoukk.github.io/YoussefMarzoukk/alexandria-mobile.gif">
      <img src="https://youssefmarzoukk.github.io/YoussefMarzoukk/alexandria.gif?v=2" width="100%" alt="Explore Youssef Marzouk’s interactive galaxy of projects, commits and merged pull requests">
    </picture>
  </a>
</p>
<p align="center"><a href="https://youssefmarzoukk.github.io/YoussefMarzoukk/#map"><strong>Explore the interactive galaxy →</strong></a></p>

<table>
<tbody>
<tr>
<td width="423" valign="top"><details><summary><picture><img src="./assets/planet0.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>FinPay</strong> · Java &amp; Spring Boot</summary><p>I tested two simultaneous €80 transfers from a €100 account. One succeeded, one failed and €20 remained.</p><a href="https://github.com/YoussefMarzoukk/finpay-recon-platform">View project &#8599;</a></details></td>
<td width="423" valign="top"><details><summary><picture><img src="./assets/comet0.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>Ebitengine #4074</strong> · Windows CI</summary><p>The Windows amd64 CI job now runs <code>go test -race</code> to catch data races on that platform.</p><a href="https://github.com/hajimehoshi/ebiten/pull/4074">View merged PR &#8599;</a></details></td>
</tr>
<tr>
<td width="423" valign="top"><details><summary><picture><img src="./assets/planet1.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>RecognaAI</strong> · C# &amp; Kafka</summary><p>I stopped the publisher and the Kafka partition leader. Three uploads produced four deliveries but only three archived PDFs.</p><a href="https://github.com/YoussefMarzoukk/RecognaAI">View project &#8599;</a></details></td>
<td width="423" valign="top"><details><summary><picture><img src="./assets/comet1.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>WebGAL #679</strong> · Name validation</summary><p>I blocked names ending in a dot or space so users could open new project folders in Windows Explorer.</p><a href="https://github.com/OpenWebGAL/WebGAL_Terre/pull/679">View merged PR &#8599;</a></details></td>
</tr>
<tr>
<td width="423" valign="top"><details><summary><picture><img src="./assets/planet2.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>TinyRateLimiter</strong> · Java &amp; Redis</summary><p>I tested a client retrying every 100 ms. Both Redis and in-memory storage granted the next token at exactly 1,000 ms.</p><a href="https://github.com/YoussefMarzoukk/TinyRateLimiter">View project &#8599;</a></details></td>
<td width="423" valign="top"><details><summary><picture><img src="./assets/comet2.png" width="25" height="25" align="absmiddle" alt=""></picture>&nbsp; <strong>WebGAL #680</strong> · GIF support</summary><p>I added GIFs to the editor’s image picker and verified that they play on Windows.</p><a href="https://github.com/OpenWebGAL/WebGAL_Terre/pull/680">View merged PR &#8599;</a></details></td>
</tr>
<tr><td colspan="2" align="center"><details><summary><picture><img src="./assets/pilot.png" width="32" height="32" align="absmiddle" alt=""></picture>&nbsp; <strong>Pet the astronaut</strong></summary><picture><source media="(max-width: 680px)" srcset="./assets/pass-small.png"><img width="100%" src="./assets/pass.png" alt="Admit one engineer. You just agreed to interview Youssef Marzouk. Only binding in zero gravity."></picture></details></td></tr>
</tbody>
</table>

# Youssef Marzouk

I build Java and Spring Boot services for banks at Sumerge. I led the rollout of a corporate account opening workflow, built REST APIs for document validation and used Kafka to send account status updates.

One question I ask when designing an API is **what happens if the server finishes the work but the client never gets the reply?**

[LinkedIn](https://www.linkedin.com/in/youssefkm/) · Confluent Certified Developer for Apache Kafka · ISTQB CTFL v4.0

## Projects

### [FinPay](https://github.com/YoussefMarzoukk/finpay-recon-platform)

Three Spring Boot services handle payments, ledger entries and reconciliation. [The retry test](https://github.com/YoussefMarzoukk/finpay-recon-platform/blob/main/core-api-service/src/test/java/org/fintech/finpay/core/integration/PaymentIdempotencyIntegrationTest.java) sends the same payment twice and checks that the account is debited once. [The concurrency test](https://github.com/YoussefMarzoukk/finpay-recon-platform/blob/main/core-api-service/src/test/java/org/fintech/finpay/core/integration/PaymentConcurrencyIntegrationTest.java) sends two €80 transfers from an account with €100. One succeeds, one fails and €20 remains. [CI run](https://github.com/YoussefMarzoukk/finpay-recon-platform/actions/runs/33877575071)

### [RecognaAI](https://github.com/YoussefMarzoukk/RecognaAI)

I built an ASP.NET Core pipeline that splits financial PDFs and sends uncertain classifications to a reviewer. In [a recovery test](https://github.com/YoussefMarzoukk/RecognaAI/blob/main/evidence/ci/phase-4/README.md), I stopped the publisher and the Kafka partition leader. Four deliveries for three uploads produced three archived PDFs. The test compared every page with the source. [CI run](https://github.com/YoussefMarzoukk/RecognaAI/actions/runs/47911659750)

### [TinyRateLimiter](https://github.com/YoussefMarzoukk/TinyRateLimiter)

A Java REST API with token bucket, sliding window and fixed window limits. [The refill tests](https://github.com/YoussefMarzoukk/TinyRateLimiter/blob/main/src/test/java/com/github/youssefmarzoukk/tinyratelimiter/storage/TokenBucketRefillTest.java) run against both Redis and in-memory storage. A client limited to one request per second can retry every 100 ms and still get its next token at exactly 1,000 ms.

## Merged contributions

- [Ebitengine #4074](https://github.com/hajimehoshi/ebiten/pull/4074) added Go race detector tests to Windows CI.
- [WebGAL Terre #679](https://github.com/OpenWebGAL/WebGAL_Terre/pull/679) blocked project names ending in a space or dot on Windows.
- [WebGAL Terre #680](https://github.com/OpenWebGAL/WebGAL_Terre/pull/680) added GIF support to the editor’s image picker.
