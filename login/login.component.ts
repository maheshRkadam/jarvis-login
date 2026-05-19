import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone:false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
 
  email = '';
  password = '';
  showPassword = false;
  isLoading = false;
  emailFocused = false;
  passwordFocused = false;
  cardTiltX = 0;
  cardTiltY = 0;
 
  private animationId!: number;
  private particles: Particle[] = [];
  private ctx!: CanvasRenderingContext2D;
 
  ngOnInit() {
    this.initCanvas();
    this.animateParticles();
  }
 
  ngOnDestroy() {
    cancelAnimationFrame(this.animationId);
  }
 
  initCanvas() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
 
    for (let i = 0; i < 80; i++) {
      this.particles.push(new Particle(canvas.width, canvas.height));
    }
  }
 
  resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
 
  animateParticles() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
 
    this.particles.forEach(p => {
      p.update(canvas.width, canvas.height);
      p.draw(this.ctx);
    });
 
    this.connectParticles(canvas);
    this.animationId = requestAnimationFrame(() => this.animateParticles());
  }
 
  connectParticles(canvas: HTMLCanvasElement) {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
 
        if (dist < 120) {
          const alpha = 1 - dist / 120;
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(139, 92, 246, ${alpha * 0.3})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
        }
      }
    }
  }
 
  onMouseMove(event: MouseEvent) {
    const card = (event.currentTarget as HTMLElement).querySelector('.login-card') as HTMLElement;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    this.cardTiltX = (event.clientY - centerY) / 25;
    this.cardTiltY = -(event.clientX - centerX) / 25;
  }
 
  onMouseLeave() {
    this.cardTiltX = 0;
    this.cardTiltY = 0;
  }
 
  onSubmit() {
    if (!this.email || !this.password) return;
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
    }, 2500);
  }
 
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
 
class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
 
  constructor(w: number, h: number) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = (Math.random() - 0.5) * 0.5;
    this.size = Math.random() * 2.5 + 0.5;
    this.opacity = Math.random() * 0.6 + 0.2;
  }
 
  update(w: number, h: number) {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > w) this.vx *= -1;
    if (this.y < 0 || this.y > h) this.vy *= -1;
  }
 
  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(139, 92, 246, ${this.opacity})`;
    ctx.fill();
  }
}
 
