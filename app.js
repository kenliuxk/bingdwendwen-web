const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const ORIGIN_X = WIDTH / 2 - 5;
const ORIGIN_Y = 380;

let waveStart = 0;
let winkStart = 0;
let earStart = 0;
let winkSide = 1;
let pointerOverHand = false;
let pointerOverEye = false;
let pointerOverEar = false;
let animationFrame = 0;
let sceneStart = performance.now();

class TurtleCanvas {
  constructor(context) {
    this.ctx = context;
    this.x = 0;
    this.y = 0;
    this.heading = 0;
    this.penDown = true;
    this.strokeStyle = "black";
    this.fillStyle = "black";
    this.lineWidth = 1;
    this.currentPath = null;
  }

  sx(x = this.x) {
    return ORIGIN_X + x;
  }

  sy(y = this.y) {
    return ORIGIN_Y - y;
  }

  penup() {
    this.penDown = false;
  }

  pendown() {
    if (!this.penDown) {
      this.penDown = true;
      if (this.currentPath) {
        this.currentPath.moveTo(this.sx(), this.sy());
      }
    }
  }

  goto(x, y) {
    const fromX = this.x;
    const fromY = this.y;
    this.x = x;
    this.y = y;
    if (this.penDown && this.currentPath) {
      this.currentPath.lineTo(this.sx(), this.sy());
    } else if (this.penDown) {
      this._strokeLine(fromX, fromY, this.x, this.y);
    }
  }

  setheading(degrees) {
    this.heading = degrees;
  }

  pencolor(color) {
    this.strokeStyle = color;
  }

  fillcolor(color) {
    this.fillStyle = color;
  }

  pensize(size) {
    this.lineWidth = size;
  }

  begin_fill() {
    this.currentPath = new Path2D();
    this.currentPath.moveTo(this.sx(), this.sy());
  }

  end_fill() {
    if (!this.currentPath) return;
    this.ctx.save();
    this.ctx.fillStyle = this.fillStyle;
    this.ctx.strokeStyle = this.strokeStyle;
    this.ctx.lineWidth = this.lineWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.fill(this.currentPath);
    this.ctx.stroke(this.currentPath);
    this.ctx.restore();
    this.currentPath = null;
  }

  circle(radius, extent = 360) {
    const steps = Math.max(12, Math.ceil(Math.abs(extent) / 2));
    const step = extent / steps;
    for (let i = 0; i < steps; i += 1) {
      this._arcStep(radius, step);
    }
  }

  _arcStep(radius, degrees) {
    const h0 = (this.heading * Math.PI) / 180;
    const direction = radius >= 0 ? 1 : -1;
    const delta = (degrees * direction * Math.PI) / 180;
    const cx = this.x - radius * Math.sin(h0);
    const cy = this.y + radius * Math.cos(h0);
    const startAngle = Math.atan2(this.y - cy, this.x - cx);
    const endAngle = startAngle + delta;
    const fromX = this.x;
    const fromY = this.y;

    this.x = cx + Math.abs(radius) * Math.cos(endAngle);
    this.y = cy + Math.abs(radius) * Math.sin(endAngle);
    this.heading += degrees * direction;

    if (!this.penDown) return;

    if (this.currentPath) {
      this.currentPath.lineTo(this.sx(), this.sy());
    } else {
      this._strokeLine(fromX, fromY, this.x, this.y);
    }
  }

  _strokeLine(fromX, fromY, toX, toY) {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.moveTo(this.sx(fromX), this.sy(fromY));
    this.ctx.lineTo(this.sx(toX), this.sy(toY));
    this.ctx.strokeStyle = this.strokeStyle;
    this.ctx.lineWidth = this.lineWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.stroke();
    this.ctx.restore();
  }

  write(text) {
    this.ctx.save();
    this.ctx.fillStyle = this.strokeStyle;
    this.ctx.font = "bold italic 16px Arial";
    this.ctx.fillText(text, this.sx(), this.sy());
    this.ctx.restore();
  }
}

function drawScene(waveProgress = 0, winkProgress = 0, earProgress = 0) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawFloatingBanner(performance.now() - sceneStart);

  ctx.save();
  ctx.fillStyle = "rgba(137, 168, 188, 0.2)";
  ctx.beginPath();
  ctx.ellipse(WIDTH / 2, 710, 230, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const turtle = new TurtleCanvas(ctx);
  turtle.pensize(1);
  drawBingDwenDwen(turtle, waveProgress, winkProgress, earProgress);
  drawWaveOverlay(waveProgress);
}

function drawFloatingBanner(elapsed) {
  const x = WIDTH / 2 + Math.sin(elapsed / 1800) * 44;
  const y = 78 + Math.sin(elapsed / 2600) * 7;
  ctx.save();
  ctx.translate(x, y);
  ctx.font = "700 26px Arial, Microsoft YaHei, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  drawBannerPill("和我互动吧  ·  PLAY WITH ME", "rgba(23, 32, 42, 0.66)");
  ctx.restore();
}

function drawBannerPill(text, color) {
  const metrics = ctx.measureText(text);
  const width = metrics.width + 42;
  const height = 42;
  const radius = 21;

  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, radius);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

function drawBingDwenDwen(turtle, waveProgress = 0, winkProgress = 0, earProgress = 0) {
  drawRaisedHand(turtle, waveProgress);

  turtle.penup();
  turtle.goto(-73, 230);
  turtle.pencolor("lightgray");
  turtle.pensize(3);
  turtle.fillcolor("white");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(20);
  turtle.circle(-250, 35);
  turtle.setheading(50);
  turtle.circle(-42, 180);
  turtle.setheading(-50);
  turtle.circle(-190, 30);
  turtle.circle(-320, 45);
  turtle.circle(120, 30);
  turtle.circle(200, 12);
  turtle.circle(-18, 85);
  turtle.circle(-180, 23);
  turtle.circle(-20, 110);
  turtle.circle(15, 115);
  turtle.circle(100, 12);
  turtle.circle(15, 120);
  turtle.circle(-15, 110);
  turtle.circle(-150, 30);
  turtle.circle(-15, 70);
  turtle.circle(-150, 10);
  turtle.circle(200, 35);
  turtle.circle(-150, 20);
  turtle.setheading(-120);
  turtle.circle(50, 30);
  turtle.circle(-35, 200);
  turtle.circle(-300, 23);
  turtle.setheading(86);
  turtle.circle(-300, 26);
  turtle.setheading(122);
  turtle.circle(-53, 160);
  turtle.end_fill();

  drawEarInners(turtle, earProgress);

  turtle.penup();
  turtle.goto(-180, -55);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.setheading(-120);
  turtle.pendown();
  turtle.circle(50, 30);
  turtle.circle(-27, 200);
  turtle.circle(-300, 20);
  turtle.setheading(-90);
  turtle.circle(300, 14);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(108, -168);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(-115);
  turtle.circle(110, 15);
  turtle.circle(200, 10);
  turtle.circle(-18, 80);
  turtle.circle(-180, 13);
  turtle.circle(-20, 90);
  turtle.circle(15, 60);
  turtle.setheading(42);
  turtle.circle(-200, 29);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(-38, -210);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(-155);
  turtle.circle(15, 100);
  turtle.circle(-10, 110);
  turtle.circle(-100, 30);
  turtle.circle(-15, 65);
  turtle.circle(-100, 10);
  turtle.circle(200, 15);
  turtle.setheading(-14);
  turtle.circle(-200, 27);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(-64, 120);
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(40);
  turtle.circle(-35, 152);
  turtle.circle(-100, 50);
  turtle.circle(-35, 130);
  turtle.circle(-100, 50);
  turtle.end_fill();

  if (winkProgress > 0 && winkSide < 0) {
    drawClosedEye(-1, winkProgress);
    turtle.penup();
    turtle.goto(-47, 86);
    turtle.pencolor("white");
    turtle.fillcolor("white");
    turtle.setheading(0);
  } else {
    turtle.penup();
    turtle.goto(-47, 55);
    turtle.fillcolor("white");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(25, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(-45, 62);
    turtle.pencolor("darkslategray");
    turtle.fillcolor("darkslategray");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(19, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(-45, 68);
    turtle.fillcolor("black");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(10, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(-47, 86);
    turtle.pencolor("white");
    turtle.fillcolor("white");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(5, 360);
    turtle.end_fill();
  }

  turtle.penup();
  turtle.goto(51, 82);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(120);
  turtle.circle(-32, 152);
  turtle.circle(-100, 55);
  turtle.circle(-25, 120);
  turtle.circle(-120, 45);
  turtle.end_fill();

  if (winkProgress > 0 && winkSide > 0) {
    drawClosedEye(1, winkProgress);
    turtle.penup();
    turtle.goto(79, 88);
    turtle.pencolor("white");
    turtle.fillcolor("white");
    turtle.setheading(0);
  } else {
    turtle.penup();
    turtle.goto(79, 60);
    turtle.fillcolor("white");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(24, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(79, 64);
    turtle.pencolor("darkslategray");
    turtle.fillcolor("darkslategray");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(19, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(79, 70);
    turtle.fillcolor("black");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(10, 360);
    turtle.end_fill();
    turtle.penup();
    turtle.goto(79, 88);
    turtle.pencolor("white");
    turtle.fillcolor("white");
    turtle.begin_fill();
    turtle.pendown();
    turtle.setheading(0);
    turtle.circle(5, 360);
    turtle.end_fill();
  }

  turtle.penup();
  turtle.goto(37, 80);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.pendown();
  turtle.circle(-8, 130);
  turtle.circle(-22, 100);
  turtle.circle(-8, 130);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(-15, 48);
  turtle.setheading(-36);
  turtle.begin_fill();
  turtle.pendown();
  turtle.circle(60, 70);
  turtle.setheading(-132);
  turtle.circle(-45, 100);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(-135, 120);
  turtle.pensize(5);
  turtle.pencolor("cyan");
  turtle.pendown();
  turtle.setheading(60);
  turtle.circle(-165, 150);
  turtle.circle(-130, 78);
  turtle.circle(-250, 30);
  turtle.circle(-138, 105);
  turtle.penup();
  turtle.goto(-131, 116);
  turtle.pencolor("slateblue");
  turtle.pendown();
  turtle.setheading(60);
  turtle.circle(-160, 144);
  turtle.circle(-120, 78);
  turtle.circle(-242, 30);
  turtle.circle(-135, 105);
  turtle.penup();
  turtle.goto(-127, 112);
  turtle.pencolor("orangered");
  turtle.pendown();
  turtle.setheading(60);
  turtle.circle(-155, 136);
  turtle.circle(-116, 86);
  turtle.circle(-220, 30);
  turtle.circle(-134, 103);
  turtle.penup();
  turtle.goto(-123, 108);
  turtle.pencolor("gold");
  turtle.pendown();
  turtle.setheading(60);
  turtle.circle(-150, 136);
  turtle.circle(-104, 86);
  turtle.circle(-220, 30);
  turtle.circle(-126, 102);
  turtle.penup();
  turtle.goto(-120, 104);
  turtle.pencolor("greenyellow");
  turtle.pendown();
  turtle.setheading(60);
  turtle.circle(-145, 136);
  turtle.circle(-90, 83);
  turtle.circle(-220, 30);
  turtle.circle(-120, 100);
  turtle.penup();

  turtle.pensize(1);
  turtle.penup();
  turtle.goto(-5, -170);
  turtle.pendown();
  turtle.pencolor("blue");
  turtle.circle(6);
  turtle.penup();
  turtle.goto(10, -170);
  turtle.pendown();
  turtle.pencolor("black");
  turtle.circle(6);
  turtle.penup();
  turtle.goto(25, -170);
  turtle.pendown();
  turtle.pencolor("brown");
  turtle.circle(6);
  turtle.penup();
  turtle.goto(2, -175);
  turtle.pendown();
  turtle.pencolor("lightgoldenrod");
  turtle.circle(6);
  turtle.penup();
  turtle.goto(16, -175);
  turtle.pendown();
  turtle.pencolor("green");
  turtle.circle(6);
  turtle.penup();

  turtle.pencolor("black");
  turtle.goto(-16, -160);
  turtle.write("BEIJING 2022");
}

function drawRaisedHand(turtle, waveProgress = 0) {
  const ease = Math.sin(waveProgress * Math.PI);
  const angle = Math.sin(waveProgress * Math.PI * 6) * 0.2 * ease;
  const pivotX = ORIGIN_X + 169;
  const pivotY = ORIGIN_Y - 24;

  turtle.ctx.save();
  turtle.ctx.translate(pivotX, pivotY);
  turtle.ctx.rotate(angle);
  turtle.ctx.translate(-pivotX, -pivotY);

  turtle.penup();
  turtle.goto(177, 112);
  turtle.pencolor("lightgray");
  turtle.pensize(3);
  turtle.fillcolor("white");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(80);
  turtle.circle(-45, 200);
  turtle.circle(-300, 23);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(182, 95);
  turtle.pencolor("black");
  turtle.pensize(1);
  turtle.fillcolor("black");
  turtle.begin_fill();
  turtle.setheading(95);
  turtle.pendown();
  turtle.circle(-37, 160);
  turtle.circle(-20, 50);
  turtle.circle(-200, 30);
  turtle.end_fill();

  turtle.penup();
  turtle.goto(220, 115);
  turtle.pencolor("brown");
  turtle.pensize(1);
  turtle.fillcolor("brown");
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(36);
  turtle.circle(-8, 180);
  turtle.circle(-60, 24);
  turtle.setheading(110);
  turtle.circle(-60, 24);
  turtle.circle(-8, 180);
  turtle.end_fill();

  turtle.ctx.restore();
}

function drawEarInners(turtle, earProgress = 0) {
  const ease = Math.sin(earProgress * Math.PI);
  const leftAngle = -Math.sin(earProgress * Math.PI * 4) * 0.22 * ease;
  const rightAngle = Math.sin(earProgress * Math.PI * 4) * 0.22 * ease;
  const leftPivot = { x: ORIGIN_X - 95, y: ORIGIN_Y - 192 };
  const rightPivot = { x: ORIGIN_X + 103, y: ORIGIN_Y - 224 };

  turtle.ctx.save();
  turtle.ctx.translate(leftPivot.x, leftPivot.y);
  turtle.ctx.rotate(leftAngle);
  turtle.ctx.translate(-leftPivot.x, -leftPivot.y);
  drawLeftEarPath(turtle, "white", "lightgray", 10);
  drawLeftEarPath(turtle, "black", "black", 1);
  turtle.ctx.restore();

  turtle.ctx.save();
  turtle.ctx.translate(rightPivot.x, rightPivot.y);
  turtle.ctx.rotate(rightAngle);
  turtle.ctx.translate(-rightPivot.x, -rightPivot.y);
  drawRightEarPath(turtle, "white", "lightgray", 10);
  drawRightEarPath(turtle, "black", "black", 1);
  turtle.ctx.restore();
}

function drawLeftEarPath(turtle, fill, stroke, lineWidth) {
  turtle.penup();
  turtle.goto(-130, 180);
  turtle.pencolor(stroke);
  turtle.pensize(lineWidth);
  turtle.fillcolor(fill);
  turtle.begin_fill();
  turtle.pendown();
  turtle.setheading(120);
  turtle.circle(-28, 160);
  turtle.setheading(210);
  turtle.circle(150, 20);
  turtle.end_fill();
}

function drawRightEarPath(turtle, fill, stroke, lineWidth) {
  turtle.penup();
  turtle.goto(90, 230);
  turtle.pencolor(stroke);
  turtle.pensize(lineWidth);
  turtle.fillcolor(fill);
  turtle.setheading(40);
  turtle.begin_fill();
  turtle.pendown();
  turtle.circle(-30, 170);
  turtle.setheading(125);
  turtle.circle(150, 23);
  turtle.end_fill();
}

drawScene();
animationFrame = requestAnimationFrame(animate);

function drawWaveOverlay(progress) {
  if (progress <= 0) return;

  const ease = Math.sin(progress * Math.PI);

  ctx.save();
  ctx.strokeStyle = `rgba(33, 91, 154, ${0.55 * ease})`;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i += 1) {
    const offset = i * 22;
    const wobble = Math.sin(progress * Math.PI * 6) * 8;
    ctx.beginPath();
    ctx.arc(ORIGIN_X + 230 + offset + wobble, ORIGIN_Y - 132 - offset * 0.15, 24 + i * 13, -0.9, 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function animate(time) {
  const waveProgress = waveStart ? Math.min((time - waveStart) / 1100, 1) : 0;
  const winkProgress = winkStart ? Math.min((time - winkStart) / 720, 1) : 0;
  const earProgress = earStart ? Math.min((time - earStart) / 900, 1) : 0;
  drawScene(waveProgress, winkProgress, earProgress);

  if (waveStart && waveProgress >= 1) {
    waveStart = 0;
  }
  if (winkStart && winkProgress >= 1) {
    winkStart = 0;
  }
  if (earStart && earProgress >= 1) {
    earStart = 0;
  }

  animationFrame = requestAnimationFrame(animate);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * HEIGHT
  };
}

function isHandPoint(point) {
  const handX = ORIGIN_X + 205;
  const handY = ORIGIN_Y - 62;
  const dx = point.x - handX;
  const dy = point.y - handY;
  return dx * dx + dy * dy < 86 * 86;
}

function isEyePoint(point) {
  const leftEye = { x: ORIGIN_X - 45, y: ORIGIN_Y - 69 };
  const rightEye = { x: ORIGIN_X + 79, y: ORIGIN_Y - 70 };
  const leftDistance = (point.x - leftEye.x) ** 2 + (point.y - leftEye.y) ** 2;
  const rightDistance = (point.x - rightEye.x) ** 2 + (point.y - rightEye.y) ** 2;
  return leftDistance < 58 ** 2 || rightDistance < 58 ** 2;
}

function isEarPoint(point) {
  const leftEar = { x: ORIGIN_X - 137, y: ORIGIN_Y - 176 };
  const rightEar = { x: ORIGIN_X + 78, y: ORIGIN_Y - 176 };
  const leftDistance = (point.x - leftEar.x) ** 2 + (point.y - leftEar.y) ** 2;
  const rightDistance = (point.x - rightEar.x) ** 2 + (point.y - rightEar.y) ** 2;
  return leftDistance < 74 ** 2 || rightDistance < 74 ** 2;
}

function drawClosedEye(side, progress) {
  if (progress <= 0) return;

  const close = Math.sin(progress * Math.PI);
  const centerX = side < 0 ? ORIGIN_X - 45 : ORIGIN_X + 79;
  const centerY = side < 0 ? ORIGIN_Y - 74 : ORIGIN_Y - 74;
  const rotation = side < 0 ? -0.22 : 0.2;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotation * close);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, 2);
  ctx.quadraticCurveTo(0, 18 * close, 26, 2);
  ctx.stroke();
  ctx.restore();
}

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(event);

  if (isHandPoint(point)) {
    waveStart = performance.now();
  } else if (isEyePoint(point)) {
    winkSide = point.x < ORIGIN_X ? -1 : 1;
    winkStart = performance.now();
  } else if (isEarPoint(point)) {
    earStart = performance.now();
  } else {
    return;
  }

  if (!animationFrame) {
    animationFrame = requestAnimationFrame(animate);
  }
});

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  const isOverHand = isHandPoint(point);
  const isOverEye = isEyePoint(point);
  const isOverEar = isEarPoint(point);
  if (
    isOverHand !== pointerOverHand ||
    isOverEye !== pointerOverEye ||
    isOverEar !== pointerOverEar
  ) {
    pointerOverHand = isOverHand;
    pointerOverEye = isOverEye;
    pointerOverEar = isOverEar;
    canvas.style.cursor = isOverHand || isOverEye || isOverEar ? "pointer" : "default";
  }
});
