import { useEffect, useRef } from "react";

export default function ParticleBackground({ dark }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const scrollRef = useRef({ direction: 0, lastScrollTime: 0 });
  const lastScrollY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return undefined;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return undefined;
    }

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 2 + 1,
      alpha: Math.random() * 0.6 + 0.3,
    }));

    let animationFrameId;

    function draw() {
      context.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const color = dark ? "139,92,246" : "99,102,241";
      const scrollIsActive =
        Date.now() - scrollRef.current.lastScrollTime < 1000;
      const scrollForce = scrollIsActive
        ? scrollRef.current.direction * 0.3
        : 0;

      particles.forEach((particle) => {
        particle.vy += scrollForce;

        const distanceX = particle.x - mouse.x;
        const distanceY = particle.y - mouse.y;
        const mouseDistance = Math.sqrt(
          distanceX * distanceX + distanceY * distanceY,
        );

        if (mouseDistance > 0 && mouseDistance < 120) {
          const force = (120 - mouseDistance) / 120;
          particle.vx += (distanceX / mouseDistance) * force * 0.8;
          particle.vy += (distanceY / mouseDistance) * force * 0.8;
        }

        const speed = Math.sqrt(
          particle.vx * particle.vx + particle.vy * particle.vy,
        );

        if (speed > 2) {
          particle.vx = (particle.vx / speed) * 2;
          particle.vy = (particle.vy / speed) * 2;
        }

        particle.vx *= 0.98;
        particle.vy *= 0.98;
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;
      });

      for (let firstIndex = 0; firstIndex < particles.length; firstIndex += 1) {
        for (
          let secondIndex = firstIndex + 1;
          secondIndex < particles.length;
          secondIndex += 1
        ) {
          const firstParticle = particles[firstIndex];
          const secondParticle = particles[secondIndex];
          const distanceX = firstParticle.x - secondParticle.x;
          const distanceY = firstParticle.y - secondParticle.y;
          const distance = Math.sqrt(
            distanceX * distanceX + distanceY * distanceY,
          );

          if (distance < 130) {
            context.beginPath();
            context.strokeStyle =
              "rgba(" + color + "," + 0.25 * (1 - distance / 130) + ")";
            context.lineWidth = 0.8;
            context.moveTo(firstParticle.x, firstParticle.y);
            context.lineTo(secondParticle.x, secondParticle.y);
            context.stroke();
          }
        }
      }

      particles.forEach((particle) => {
        const gradient = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.radius * 3,
        );
        gradient.addColorStop(0, "rgba(" + color + "," + particle.alpha + ")");
        gradient.addColorStop(1, "rgba(" + color + ",0)");
        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          particle.radius * 3,
          0,
          Math.PI * 2,
        );
        context.fillStyle = gradient;
        context.fill();
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(" + color + "," + particle.alpha + ")";
        context.fill();
      });

      if (mouse.x > 0) {
        const mouseGlow = context.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          80,
        );
        mouseGlow.addColorStop(0, "rgba(" + color + ",0.08)");
        mouseGlow.addColorStop(1, "rgba(" + color + ",0)");
        context.beginPath();
        context.arc(mouse.x, mouse.y, 80, 0, Math.PI * 2);
        context.fillStyle = mouseGlow;
        context.fill();
      }

      animationFrameId = window.requestAnimationFrame(draw);
    }

    function handleMouseMove(event) {
      mouseRef.current = { x: event.clientX, y: event.clientY };
    }

    function handleScroll() {
      const currentY = window.scrollY;
      const direction = currentY > lastScrollY.current ? 1 : -1;
      lastScrollY.current = currentY;
      scrollRef.current = { direction, lastScrollTime: Date.now() };
    }

    function handleResize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    draw();
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}
