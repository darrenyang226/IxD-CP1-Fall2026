let pHue = 0    // pendulum colour: a hue from 0 to TWO_PI

// Double pendulum settings
let r1 = 140    // length of arm 1
let r2 = 130    // length of arm 2
let m1 = 12     // mass of bob 1
let m2 = 10     // mass of bob 2
let g = 0.6     // strength of gravity

// The pendulum's state: two angles, and how fast each one is changing
let a1, a2
let a1v = 0
let a2v = 0

let trail = []  // recent positions of the lower bob

// The jumper rests, then moves each time its timer runs out
let jumpX, jumpY        // where it is now
let targetX, targetY    // where it is heading
let lastJump = 0        // the millis() time of the last jump
let waitTime = 2400     // milliseconds to wait between jumps

function setup() {
    createCanvas(800, 600)
    colorMode(HSB, TWO_PI, 1, 1, 1)

    jumpX = width*0.2
    jumpY = height*0.75
    targetX = jumpX
    targetY = jumpY

    // Start with both arms lifted high, far from rest
    a1 = PI * 0.6
    a2 = PI * 0.8
}

function draw() {
    background(0)

    // --- The jumper ---
    // millis() is the time since the sketch started,
    // so this is how long it has been since the last jump
    let elapsed = millis() - lastJump
    if (elapsed > waitTime) {
        jump()
        elapsed = 0
    }

    // Glide toward the target: each frame, cover 10% of the distance left
    jumpX = lerp(jumpX, targetX, 0.1)
    jumpY = lerp(jumpY, targetY, 0.1)

    // lerp() only ever gets closer, so when the jumper is very close,
    // snap it exactly onto the target so it fully stops
    if (dist(jumpX, jumpY, targetX, targetY) < 2) {
        jumpX = targetX
        jumpY = targetY
    }

    // A ring that fills up as the timer counts toward the next jump
    let progress = elapsed / waitTime
    noFill()
    stroke(0, 0, 1, 0.4)    // white at 40% opacity, so it blends in as a soft grey
    strokeWeight(3)
    if (progress > 0.02) {
        arc(jumpX, jumpY, 140, 140, -HALF_PI, -HALF_PI + TWO_PI*progress)
    }

    // The jumper takes the pendulum's colour while it is moving,
    // and goes back to white as soon as it has stopped on its target
    let moving = jumpX != targetX || jumpY != targetY
    noStroke()
    if (moving) {
        fill(pHue, 0.8, 1)
    } else {
        fill(0, 0, 1)
    }
    blob(jumpX, jumpY, 40, 24, 0)

    // --- The double pendulum ---
    // Run the physics in 10 small steps per frame.
    // One big step lets errors pile up until the pendulum flies apart.
    for (let i = 0; i < 10; i++) {
        updatePendulum(0.1)
    }

    // sin and cos turn each angle into an x, y position
    let x1 = r1 * sin(a1)
    let y1 = r1 * cos(a1)
    let x2 = x1 + r2 * sin(a2)
    let y2 = y1 + r2 * cos(a2)

    trail.push({ x: x2, y: y2 })
    if (trail.length > 150) {
        trail.shift()
    }

    push()
    translate(width*0.5, 280)

    // Trail of the lower bob, drawn as many short lines
    // so each piece can have its own colour and transparency
    strokeWeight(2)
    for (let i = 1; i < trail.length; i++) {
        let k = i / trail.length    // 0 = oldest point, 1 = newest
        stroke((pHue + k*1.5) % TWO_PI, 0.8, 1, k)
        line(trail[i-1].x, trail[i-1].y, trail[i].x, trail[i].y)
    }

    // Arms and bobs
    stroke(0, 0, 1)
    strokeWeight(2)
    line(0, 0, x1, y1)
    line(x1, y1, x2, y2)
    fill(pHue, 0.8, 0.8)
    circle(x1, y1, 40)
    circle(x2, y2, 32)
    pop()
}

// Draw a wobbly, organic circle.
// For each of 60 points around a circle, noise() decides how far out
// the point sits. Sampling noise along a circle (using cos and sin as
// its inputs) makes the outline close up without a seam, and moving
// through noise's third dimension over time makes it ripple.
// 'seed' shifts where we sample, so each blob wobbles differently.
function blob(x, y, radius, wobble, seed) {
    let t = millis() * 0.0008
    push()
    translate(x, y)
    beginShape()
    for (let i = 0; i < 60; i++) {
        let a = i / 60 * TWO_PI
        let n = noise(cos(a)*0.7 + 1 + seed, sin(a)*0.7 + 1 + seed, t)
        let r = radius + (n - 0.5) * 2 * wobble
        vertex(r * cos(a), r * sin(a))
    }
    endShape(CLOSE)
    pop()
}

// Called when the timer runs out
function jump() {
    targetX = random(80, width - 80)
    targetY = random(80, height - 80)
    lastJump = millis()      // restart the timer
    pHue = random(TWO_PI)    // each jump also recolours the pendulum
}

// The double pendulum equations of motion.
// They work out how fast each angle should speed up or slow down,
// from gravity and from the pull of the other arm.
function updatePendulum(dt) {
    let num1 = -g * (2*m1 + m2) * sin(a1)
    let num2 = -m2 * g * sin(a1 - 2*a2)
    let num3 = -2 * sin(a1 - a2) * m2
    let num4 = a2v*a2v*r2 + a1v*a1v*r1*cos(a1 - a2)
    let den = r1 * (2*m1 + m2 - m2*cos(2*a1 - 2*a2))
    let a1acc = (num1 + num2 + num3*num4) / den

    num1 = 2 * sin(a1 - a2)
    num2 = a1v*a1v*r1*(m1 + m2)
    num3 = g*(m1 + m2)*cos(a1)
    num4 = a2v*a2v*r2*m2*cos(a1 - a2)
    den = r2 * (2*m1 + m2 - m2*cos(2*a1 - 2*a2))
    let a2acc = (num1 * (num2 + num3 + num4)) / den

    // acceleration changes velocity, velocity changes angle
    // (dt is the size of the step: 0.1 of a frame)
    a1v += a1acc * dt
    a2v += a2acc * dt
    a1 += a1v * dt
    a2 += a2v * dt
}
