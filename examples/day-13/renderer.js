function createRenderer(canvas, { skyWidth, chimneyWidth, presentSize, birdWidth, maxLife }) {
  const context = canvas.getContext('2d');
  const birdFlapRate = 4; // Wing beats per second.
  const starColumns = 26;
  const starRows = 8;
  const stars = [];

  // Spread the stars out, but vary their positions so they don't form a grid.
  for (let column = 0; column < starColumns; column++) {
    const verticalOffset = Math.random() * canvas.height;
    for (let row = 0; row < starRows; row++) {
      stars.push({
        x: (column + 0.1 + Math.random() * 0.8) * skyWidth / starColumns,
        y: ((row + 0.1 + Math.random() * 0.8) * canvas.height / starRows + verticalOffset) % canvas.height,
        radius: 0.85 + Math.random() * 0.75,
      });
    }
  }

  function drawSky(skyOffset) {
    context.fillStyle = '#0b1329';
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = '#fff';
    context.beginPath();
    for (const { x, y, radius } of stars) {
      // Keep a star visible until the last part of the dot leaves the screen.
      const starX = (x - skyOffset + skyWidth + radius) % skyWidth - radius;
      if (starX - radius >= canvas.width) continue;
      context.moveTo(starX + radius, y);
      context.arc(starX, y, radius, 0, Math.PI * 2);
    }
    context.fill();
  }

  function drawFacade(left, top, width, height, { lit, shaded }) {
    const paint = context.createLinearGradient(0, top, 0, top + 8);
    paint.addColorStop(0, lit);
    paint.addColorStop(1, shaded);
    context.fillStyle = paint;
    context.fillRect(left, top, width, height);

    context.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (let boardY = 7; boardY < height; boardY += 7) {
      context.fillRect(left, top + boardY, width, 1);
    }

    const windowCount = width >= 90 ? 3 : 2;
    const windowSpacing = width / (windowCount + 1);
    const windowTop = top + 10;
    for (let index = 1; index <= windowCount; index++) {
      const windowLeft = left + index * windowSpacing - 7;

      context.fillStyle = '#c2c6cb';
      context.fillRect(windowLeft, windowTop, 14, 18);
      context.fillRect(windowLeft - 2, windowTop + 16, 18, 2);

      context.fillStyle = '#ffe49c';
      context.fillRect(windowLeft + 2, windowTop + 2, 10, 14);

      context.fillStyle = '#7a6c66';
      context.fillRect(windowLeft + 6, windowTop + 2, 2, 14);
      context.fillRect(windowLeft + 2, windowTop + 8, 10, 2);
    }
  }

  function drawRooftops(roofPositions) {
    context.lineWidth = 3;
    for (const { left, width, eave, eaveY, peakX, peakY, wall, chimney } of roofPositions) {
      drawFacade(left + 8, eaveY, width - 16, eave, wall);
      if (chimney) {
        context.fillStyle = wall.shaded;
        context.fillRect(chimney.left, chimney.top, chimneyWidth, eaveY - chimney.top);
      }

      context.fillStyle = '#35445e';
      context.beginPath();
      context.moveTo(left, eaveY);
      context.lineTo(peakX, peakY);
      context.lineTo(left + width, eaveY);
      context.fill();

      // Filling closes the triangle; the stroke only follows the snowy slopes.
      context.strokeStyle = '#717f98';
      context.stroke();
    }
  }

  function drawPresent({ x, y }) {
    context.fillStyle = 'rgba(155, 206, 251, 0.65)';
    context.fillRect(x + (presentSize - 2) / 2, y - 10, 2, 10);

    context.fillStyle = '#199445';
    context.fillRect(x, y, presentSize, presentSize);
    context.fillStyle = '#35bf63';
    context.fillRect(x, y, presentSize, 4);
    context.fillStyle = '#ffe29a';
    context.fillRect(x + (presentSize - 4) / 2, y, 4, presentSize);
    context.fillRect(x, y + 6, presentSize, 3);
  }

  function drawBird({ x, y, age }) {
    context.save();
    context.translate(x, y);

    // The pointed beak leads on the left; the forked tail trails on the right.
    context.fillStyle = '#472961';
    context.beginPath();
    context.moveTo(0, -2);
    context.lineTo(5, -5);
    context.quadraticCurveTo(8, -11, 14, -7);
    context.quadraticCurveTo(18, -2, 24, -2);
    context.lineTo(birdWidth, -6);
    context.lineTo(29, 2);
    context.lineTo(birdWidth, 4);
    context.lineTo(23, 5);
    context.quadraticCurveTo(11, 10, 6, 1);
    context.closePath();
    context.fill();

    const wingTip = Math.sin(age * birdFlapRate * Math.PI * 2) * 15;
    context.fillStyle = '#ba84e4';
    context.beginPath();
    context.moveTo(13, -1);
    context.quadraticCurveTo(14, wingTip * 0.75, 24, wingTip);
    context.quadraticCurveTo(22, 4, 17, 5);
    context.quadraticCurveTo(13, 5, 13, -1);
    context.fill();

    context.fillStyle = '#302041';
    context.fillRect(8, -5, 2, 2);
    context.restore();
  }

  function drawSleigh({ x, y }) {
    context.save();
    context.translate(x, y);

    // Two supports and a runner that curves up at the front.
    context.fillStyle = '#d99a3f';
    context.fillRect(14, 25, 4, 13);
    context.fillRect(41, 25, 4, 13);
    context.strokeStyle = '#ffc667';
    context.lineWidth = 4;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(2, 38);
    context.lineTo(47, 38);
    context.quadraticCurveTo(55, 38, 58, 29);
    context.stroke();

    // The tall back drops into the seat, then rises again at the nose.
    context.fillStyle = '#ff3838';
    context.beginPath();
    context.moveTo(2, 0);
    context.lineTo(15, 0);
    context.quadraticCurveTo(19, 0, 21, 6);
    context.lineTo(24, 16);
    context.lineTo(39, 16);
    context.quadraticCurveTo(47, 16, 50, 8);
    context.lineTo(57, 8);
    context.quadraticCurveTo(55, 26, 44, 26);
    context.lineTo(13, 26);
    context.quadraticCurveTo(5, 26, 4, 19);
    context.closePath();
    context.fill();

    context.restore();
  }

  function drawScoring(score, deliveryLabels) {
    context.save();
    context.font = 'bold 16px system-ui, sans-serif';
    context.lineWidth = 3;
    context.lineJoin = 'round';
    context.strokeStyle = '#0b1329';
    context.fillStyle = '#ffe29a';

    context.textAlign = 'center';
    context.textBaseline = 'bottom';
    for (const { x, y } of deliveryLabels) {
      context.strokeText('+1', x, y);
      context.fillText('+1', x, y);
    }

    context.textAlign = 'right';
    context.textBaseline = 'top';
    const label = `Score: ${score}`;
    context.strokeText(label, canvas.width - 12, 8);
    context.fillText(label, canvas.width - 12, 8);
    context.restore();
  }

  function drawLife(life) {
    context.save();
    context.font = 'bold 22px system-ui, sans-serif';
    context.textAlign = 'left';
    context.textBaseline = 'top';
    context.fillStyle = '#ff7384';
    context.fillText('♥'.repeat(life) + '♡'.repeat(maxLife - life), 12, 6);
    context.restore();
  }

  function drawGameOver() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    context.save();
    context.fillStyle = 'rgba(11, 19, 41, 0.92)';
    context.fillRect(centerX - 160, centerY - 56, 320, 112);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'bold 36px system-ui, sans-serif';
    context.fillStyle = '#ffe29a';
    context.fillText('Game Over', centerX, centerY - 16);
    context.font = '16px system-ui, sans-serif';
    context.fillStyle = '#f0f3f8';
    context.fillText('Press R or choose Restart to play again', centerX, centerY + 24);
    context.restore();
  }

  return function drawGameWorld({ skyOffset, presents, birds, sleigh, score, deliveryLabels, life }, roofPositions) {
    drawSky(skyOffset);
    drawRooftops(roofPositions);
    for (const present of presents) drawPresent(present);
    for (const bird of birds) drawBird(bird);
    drawSleigh(sleigh);
    drawScoring(score, deliveryLabels);
    drawLife(life);
    if (life === 0) drawGameOver();
  };
}
