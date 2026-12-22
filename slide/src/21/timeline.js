// Beat 1 (arrival): matrix header, source line and row RSA.
tl.fromTo("#s21-th th, #s21-th2 th", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 0.4);
tl.fromTo("#s21-r1", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 1.4);
tl.fromTo("#s21-src", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 1.8);
tl.set("#s21 .s21-rep", { opacity: 0 }, 0);
beat(2);
tl.fromTo("#s21-r2", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
beat(3);
tl.fromTo("#s21-r3", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
beat(4);
tl.fromTo("#s21-r4", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
beat(5);
// Beat 5: row DH, then the Replacement column fills teal (post-quantum).
tl.fromTo("#s21-r5", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" });
tl.fromTo("#s21 .s21-rep", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.inOut", stagger: 0.05, immediateRender: false }, "<0.35");
