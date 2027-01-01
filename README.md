[![Youssef Marzouk, Software Engineer. Explore my projects and open-source work in orbit.](https://youssefmarzoukk.github.io/YoussefMarzoukk/alexandria.gif)](https://youssefmarzoukk.github.io/YoussefMarzoukk/#map)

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
