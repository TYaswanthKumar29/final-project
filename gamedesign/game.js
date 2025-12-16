// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 600;
canvas.height = 400;

// Projectile class
class Projectile {
  constructor(game, x, y) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.width = 10;
    this.height = 3;
    this.speedX = 7;
    this.markedForDeletion = false;
  }

  update() {
    this.x += this.speedX;
    if (this.x > this.game.width * 0.8) {
      this.markedForDeletion = true;
    }
  }

  draw(context) {
    context.fillStyle = 'yellow';
    context.fillRect(this.x, this.y, this.width, this.height);
  }
}

// Player class
class Player {
  constructor(game) {
    this.game = game;
    this.width = 50;
    this.height = 70;
    this.x = 20;
    this.y = 100;
    this.speedY = 0;
    this.maxSpeed = 4;
    this.projectiles = [];
    this.ammo = 20;
    this.maxAmmo = 50;
  }

  update(deltaTime) {
    this.y += this.speedY;
    // Keep player inside canvas vertically
    if (this.y < 0) this.y = 0;
    if (this.y + this.height > this.game.height)
      this.y = this.game.height - this.height;

    // Update projectiles and remove the ones marked for deletion
    this.projectiles.forEach(p => p.update());
    this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

    // Ammo recharge every 500 milliseconds handled in game update
  }

  draw(context) {
    context.fillStyle = "#4ecdc4";
    context.fillRect(this.x, this.y, this.width, this.height);
    // Draw projectiles
    this.projectiles.forEach(p => p.draw(context));
  }

  shoot() {
    if (this.ammo > 0) {
      const projectile = new Projectile(this.game, this.x + this.width, this.y + this.height / 2);
      this.projectiles.push(projectile);
      this.ammo--;
    }
  }
}

// Input handler
class InputHandler {
  constructor(game) {
    this.game = game;
    window.addEventListener('keydown', e => {
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !this.game.keys.includes(e.key)) {
        this.game.keys.push(e.key);
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        this.game.player.shoot();
      }
    });
    
    window.addEventListener('keyup', e => {
      const index = this.game.keys.indexOf(e.key);
      if (index > -1) this.game.keys.splice(index, 1);
    });
  }
}

// Main game class
class Game {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.player = new Player(this);
    this.input = new InputHandler(this);
    this.keys = [];

    // Ammo recharge system
    this.ammoTimer = 0;
    this.ammoInterval = 500; // milliseconds
  }

  update(deltaTime) {
    // Player movement
    if (this.keys.includes('ArrowUp')) {
      this.player.speedY = -this.player.maxSpeed;
    } else if (this.keys.includes('ArrowDown')) {
      this.player.speedY = this.player.maxSpeed;
    } else {
      this.player.speedY = 0;
    }
    
    // Recharge ammo every ammoInterval milliseconds if ammo less than max
    if (this.ammoTimer > this.ammoInterval) {
      if (this.player.ammo < this.player.maxAmmo) {
        this.player.ammo++;
      }
      this.ammoTimer = 0;
    } else {
      this.ammoTimer += deltaTime;
    }

    this.player.update(deltaTime);
  }

  draw(context) {
    this.player.draw(context);
    // Draw ammo display as small white bars on top left
    for (let i = 0; i < this.player.ammo; i++) {
      context.fillStyle = 'white';
      context.fillRect(20 + i * 7, 20, 5, 20);
    }
  }
}

const game = new Game(canvas.width, canvas.height);

let lastTime = 0;
function animate(timeStamp = 0) {
  const deltaTime = timeStamp - lastTime;
  lastTime = timeStamp;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  game.update(deltaTime);
  game.draw(ctx);
  requestAnimationFrame(animate);
}
animate();