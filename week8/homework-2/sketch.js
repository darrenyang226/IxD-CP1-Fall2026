// Runs once, at the start
function setup() {
  // Make a 600 x 600 pixel canvas
  createCanvas(600, 600);

  // Colours = Hue (0-360), Saturation (0-100), Brightness (0-100), Alpha/transparency (0-100)
  colorMode(HSB, 360, 100, 100, 100);

  // Text settings: a computer-style font, all the same size,
  // centred on each spot in the grid
  textFont("monospace");
  textSize(16);
  textAlign(CENTER, CENTER);
}

// Runs over and over, about 60 times a second
function draw() {
  // Almost black, with a tiny hint of green, like an old computer screen
  background(120, 100, 4);

  // The gap between numbers, in pixels
  let spacing = 20;

  // How "zoomed in" the noise is (smaller = bigger, smoother blobs)
  let scale = 0.01;

  // Time: frameCount goes up by 1 every frame,
  // so t slowly grows and the pattern changes
  let t = frameCount * 0.01;

  // No outline around the numbers
  noStroke();

  // Go down the canvas, one row at a time
  for (let y = spacing / 2; y < height; y += spacing) {
    // Go across each row, one number at a time
    for (let x = spacing / 2; x < width; x += spacing) {

      // Get a smooth random number from 0 to 1 for this spot and this moment
      let n = noise(x * scale, y * scale, t);

      // Hue: stay in the greens, from 100 (yellow-green) to 140 (emerald green)
      let hue = map(n, 0, 1, 100, 140);

      // Saturation: dim numbers are deep green, bright ones are paler, like glowing light
      let sat = map(n, 0, 1, 100, 50);

      // Brightness: low noise fades into the dark, high noise glows
      let bright = map(n, 0, 1, 15, 100);

      // Set the colour
      fill(hue, sat, bright);

      // THE FIX: noise() changes smoothly instead of jumping around.
      // x * 0.5 and y * 0.5 give each spot its own number,
      // frameCount * 0.05 slowly moves it along over time,
      // and round() turns it into 0 or 1.
      // So each number stays the same for a while, then flips
      let digit = round(noise(x * 0.5, y * 0.5, frameCount * 0.05));

      // Draw the number
      text(digit, x, y);
    }
  }
}