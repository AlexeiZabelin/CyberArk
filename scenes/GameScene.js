class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.save = data.save || SaveSystem.createSave({ name: 'RUNNER', colors: {} });
    }

    create() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(CYBER.colors.bgDark);
        this.score = this.save.score || 0;
        this.health = this.save.health || 100;
        this.maxHealth = 100;
        this.energy = 100;
        this.maxEnergy = 100;
        this.isAttacking = false;
        this.attackCooldown = false;
        this.shootCooldown = false;
        this.facingRight = true;
        this.isDead = false;
        this.playerInvulnerable = false;
        this.playerBlocking = false;
        this.playerState = 'idle';

        this.generatePlayerTextures();
        this.generateBossTextures();
        this.createBackground();
        this.createLevel();
        this.createPlayer();
        this.createAnimations();
        this.createEnemies();
        this.createBullets();
        this.createBoss();
        this.createHUD();
        this.createInput();
        this.createCamera();

        this.time.addEvent({
            delay: 30000,
            callback: () => this.autoSave(),
            loop: true,
        });
    }

    generatePlayerTextures() {
        const c = this.save.colors || {};
        const hair = Phaser.Display.Color.HexStringToColor(c.hair || '#ff00ff').color;
        const skin = Phaser.Display.Color.HexStringToColor(c.skin || '#e8b87a').color;
        const eyes = Phaser.Display.Color.HexStringToColor(c.eyes || '#00ffff').color;
        const outfit = Phaser.Display.Color.HexStringToColor(c.outfit || '#1a1a3e').color;
        const accent = Phaser.Display.Color.HexStringToColor(c.accent || '#ff00ff').color;

        const pal = {
            'C': 0x1a1a2e,
            'H': hair,
            'F': eyes,
            'E': accent,
            'O': outfit,
            'S': 0x111122,
            'K': skin,
        };

        const frames = {
            'player_idle': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '..OOOOOO....',
                '.OOOOOOOOO..',
                '.OOOOOOOK...',
                '..OOOOOO....',
                '..OOOOOO....',
                '...OO.OO....',
                '...OO.OO....',
                '...SS..SS...',
                '...SS..SS...',
                '............',
            ],
            'player_walk1': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '..OOOOOO....',
                '.OOOOOOOOO..',
                '..OOOOOOOK..',
                '..OOOOOO....',
                '..OOOOOO....',
                '.OO.....OO..',
                'OO.......OO.',
                'SS..........',
                '............',
                '............',
            ],
            'player_walk2': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '..OOOOOO....',
                '.OOOOOOOOO..',
                '.OOOOOK.....',
                '..OOOOOO....',
                '..OOOOOO....',
                '..OO...OO...',
                '.OO.....OO..',
                '..........SS',
                '............',
                '............',
            ],
            'player_jump': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '..OOOOOO....',
                '.OOOOOOOOO..',
                '.OOOOOOOO...',
                '..OOOOOO....',
                '..OOOOOO....',
                '..OOOOOO....',
                '...OOOO.....',
                '...SSSS.....',
                '............',
                '............',
            ],
            'player_attack': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '..OOOOOOOOOO',
                '.OOOOOOOOOOK',
                '.OOOOOOOOO..',
                '..OOOOOO....',
                '..OOOOOO....',
                '...OO.OO....',
                '...OO.OO....',
                '...SS..SS...',
                '...SS..SS...',
                '............',
            ],
            'player_block': [
                '....CCCC....',
                '...CCCCCC...',
                '..CKKHHCF...',
                '..CKKHHCF...',
                '..CKKKKCE...',
                '...CCCCC....',
                '.AAAAAAAAA..',
                'AAAAAAAAAAAA',
                '.AAAAAAAAA..',
                '..OOOOOO....',
                '..OOOOOO....',
                '...OO.OO....',
                '...OO.OO....',
                '...SS..SS...',
                '...SS..SS...',
                '............',
            ],
        };

        for (const [key, rows] of Object.entries(frames)) {
            this.makePixelArt(key, 12, 16, rows, pal);
        }
    }

    makePixelArt(key, w, h, rows, palette) {
        if (this.textures.exists(key)) {
            this.textures.remove(key);
        }
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        for (let y = 0; y < rows.length; y++) {
            for (let x = 0; x < rows[y].length; x++) {
                const ch = rows[y][x];
                if (ch !== '.' && palette[ch] !== undefined) {
                    g.fillStyle(palette[ch]);
                    g.fillRect(x, y, 1, 1);
                }
            }
        }
        g.generateTexture(key, w, h);
        g.destroy();
    }

    createAnimations() {
        this.anims.create({
            key: 'player_idle',
            frames: [{ key: 'player_idle' }],
            frameRate: 1,
            repeat: -1,
        });

        this.anims.create({
            key: 'player_walk',
            frames: [
                { key: 'player_walk1' },
                { key: 'player_idle' },
                { key: 'player_walk2' },
                { key: 'player_idle' },
            ],
            frameRate: 8,
            repeat: -1,
        });

        this.anims.create({
            key: 'player_jump',
            frames: [{ key: 'player_jump' }],
            frameRate: 1,
            repeat: 0,
        });

        this.anims.create({
            key: 'player_attack',
            frames: [{ key: 'player_attack' }, { key: 'player_idle' }],
            frameRate: 6,
            repeat: 0,
        });

        this.anims.create({
            key: 'player_block',
            frames: [{ key: 'player_block' }],
            frameRate: 1,
            repeat: 0,
        });
    }

    createBackground() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const bg = this.add.graphics();

        bg.fillStyle(0x0a0a1a, 1);
        bg.fillRect(0, 0, W * 3, H);

        for (let i = 0; i < 40; i++) {
            const bx = Phaser.Math.Between(0, W * 3);
            const bh = Phaser.Math.Between(80, 280);
            const bw = Phaser.Math.Between(20, 60);
            bg.fillStyle(0x08081a, 1);
            bg.fillRect(bx, H - bh - 120, bw, bh);

            for (let wy = H - bh - 110; wy < H - 130; wy += 12) {
                for (let wx = bx + 4; wx < bx + bw - 4; wx += 8) {
                    if (Math.random() > 0.4) {
                        const wc = Phaser.Utils.Array.GetRandom([0x00ffff, 0xff00ff, 0xffff00, 0xff1493]);
                        bg.fillStyle(wc, Phaser.Math.FloatBetween(0.2, 0.6));
                        bg.fillRect(wx, wy, 4, 4);
                    }
                }
            }
        }

        for (let i = 0; i < 15; i++) {
            const nx = Phaser.Math.Between(50, W * 3 - 50);
            const ny = Phaser.Math.Between(50, H - 200);
            const nc = Phaser.Utils.Array.GetRandom([0x00ffff, 0xff00ff, 0xff1493]);
            bg.fillStyle(nc, 0.3);
            bg.fillRect(nx, ny, Phaser.Math.Between(20, 60), 8);
        }

        bg.setScrollFactor(0.3, 0);
    }

    createLevel() {
        this.platforms = this.physics.add.staticGroup();

        for (let x = 0; x < 6400; x += 64) {
            const ground = this.platforms.create(x + 32, 608, 'tile_ground');
            ground.setScale(4).refreshBody();
        }

        const platformData = [
            { x: 200, y: 480, w: 192 },
            { x: 500, y: 400, w: 128 },
            { x: 800, y: 350, w: 192 },
            { x: 1100, y: 450, w: 128 },
            { x: 1400, y: 380, w: 256 },
            { x: 1700, y: 300, w: 128 },
            { x: 2000, y: 420, w: 192 },
            { x: 2300, y: 350, w: 128 },
            { x: 2600, y: 280, w: 256 },
            { x: 2900, y: 450, w: 128 },
            { x: 3200, y: 380, w: 192 },
            { x: 3500, y: 300, w: 128 },
            { x: 3800, y: 420, w: 256 },
            { x: 4100, y: 350, w: 128 },
            { x: 4400, y: 280, w: 192 },
            { x: 4700, y: 450, w: 128 },
            { x: 5000, y: 380, w: 256 },
            { x: 5300, y: 300, w: 128 },
            { x: 5600, y: 420, w: 192 },
            { x: 5900, y: 350, w: 128 },
        ];

        platformData.forEach(p => {
            const plat = this.platforms.create(p.x, p.y, 'tile_platform');
            plat.setScale(p.w / 16, 2).refreshBody();
            plat.setTint(0xff00ff);
        });
    }

    createPlayer() {
        this.player = this.physics.add.sprite(100, 500, 'player_idle');
        this.player.setScale(4);
        this.player.setCollideWorldBounds(false);
        this.player.setBounce(0);
        this.player.setDrag(800, 0);
        this.player.setMaxVelocity(320, 600);
        this.player.setDepth(10);
        this.player.anims.play('player_idle');

        this.physics.add.collider(this.player, this.platforms);
    }

    createEnemies() {
        this.enemies = this.physics.add.group();

        const enemyPositions = [
            { x: 400, y: 500, type: 'drone' },
            { x: 800, y: 300, type: 'drone' },
            { x: 1200, y: 500, type: 'bot' },
            { x: 1600, y: 340, type: 'drone' },
            { x: 2000, y: 500, type: 'bot' },
            { x: 2400, y: 300, type: 'drone' },
            { x: 2800, y: 500, type: 'bot' },
            { x: 3200, y: 340, type: 'drone' },
            { x: 3600, y: 500, type: 'bot' },
            { x: 4000, y: 300, type: 'drone' },
            { x: 4400, y: 500, type: 'bot' },
            { x: 4800, y: 340, type: 'drone' },
            { x: 5200, y: 500, type: 'bot' },
        ];

        enemyPositions.forEach(ep => {
            const texKey = ep.type === 'drone' ? 'enemy_drone' : 'enemy_bot';
            const enemy = this.enemies.create(ep.x, ep.y, texKey);
            enemy.setScale(3);
            enemy.setBounce(0);
            enemy.setCollideWorldBounds(false);
            enemy.hp = ep.type === 'drone' ? 30 : 60;
            enemy.maxHp = enemy.hp;
            enemy.enemyType = ep.type;
            enemy.speed = ep.type === 'drone' ? 80 : 60;
            enemy.direction = ep.type === 'drone' ? 0 : (Math.random() > 0.5 ? 1 : -1);
            enemy.setVelocityX(enemy.speed * enemy.direction);
            enemy.setDepth(5);

            if (ep.type === 'bot') {
                enemy.patrolTimer = this.time.addEvent({
                    delay: Phaser.Math.Between(2000, 4000),
                    callback: () => {
                        enemy.direction *= -1;
                        enemy.setVelocityX(enemy.speed * enemy.direction);
                    },
                    loop: true,
                });
            }
        });

        this.physics.add.collider(this.enemies, this.platforms);
        this.physics.add.overlap(this.player, this.enemies, this.onPlayerTouchEnemy, null, this);
    }

    createBullets() {
        this.bullets = this.physics.add.group({
            allowGravity: false,
        });
        this.physics.add.collider(this.bullets, this.platforms, (bullet) => {
            this.createMuzzleFlash(bullet.x, bullet.y, 0xffff00);
            bullet.destroy();
        });
        this.physics.add.overlap(this.bullets, this.enemies, this.onBulletHitEnemy, null, this);

        this.katanaZone = this.add.zone(0, 0, 80, 60);
        this.physics.add.existing(this.katanaZone, false);
        this.katanaZone.body.setAllowGravity(false);
        this.katanaZone.body.enable = false;
        this.physics.add.overlap(this.katanaZone, this.enemies, this.onKatanaHitEnemy, null, this);
    }

    createHUD() {
        const hud = this.add.graphics();
        hud.setScrollFactor(0);
        hud.setDepth(50);

        hud.fillStyle(0x000000, 0.6);
        hud.fillRoundedRect(10, 10, 220, 90, 4);
        hud.lineStyle(1, CYBER.colors.neonCyan, 0.3);
        hud.strokeRoundedRect(10, 10, 220, 90, 4);

        this.add.text(20, 16, 'HP', {
            fontSize: '12px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textRed,
        }).setScrollFactor(0).setDepth(51);

        hud.fillStyle(0x222233);
        hud.fillRect(50, 16, 160, 14);
        this.healthBar = this.add.graphics().setScrollFactor(0).setDepth(51);
        this.updateHealthBar();

        this.add.text(20, 38, 'EN', {
            fontSize: '12px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textCyan,
        }).setScrollFactor(0).setDepth(51);

        hud.fillStyle(0x222233);
        hud.fillRect(50, 38, 160, 14);
        this.energyBar = this.add.graphics().setScrollFactor(0).setDepth(51);
        this.updateEnergyBar();

        this.scoreText = this.add.text(20, 62, `SCORE: ${this.score}`, {
            fontSize: '14px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textYellow,
        }).setScrollFactor(0).setDepth(51);

        this.add.text(20, 82, this.save.name || 'RUNNER', {
            fontSize: '11px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textDim,
        }).setScrollFactor(0).setDepth(51);

        this.weaponText = this.add.text(940, 20, '// КАТАНА', {
            fontSize: '14px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textCyan,
        }).setOrigin(1, 0).setScrollFactor(0).setDepth(51);

        this.add.text(480, 620, '[A/D] ДВИЖЕНИЕ  [W/ПРОБЕЛ] ПРЫЖОК  [Z] КАТАНА  [X] ПИСТОЛЕТ  [S] БЛОК  [ESC] МЕНЮ', {
            fontSize: '11px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textDim,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(51);
    }

    updateHealthBar() {
        this.healthBar.clear();
        const ratio = this.health / this.maxHealth;
        const color = ratio > 0.5 ? 0x00ff41 : ratio > 0.25 ? 0xffff00 : 0xff0033;
        this.healthBar.fillStyle(color);
        this.healthBar.fillRect(50, 16, 160 * ratio, 14);
    }

    updateEnergyBar() {
        this.energyBar.clear();
        const ratio = this.energy / this.maxEnergy;
        this.energyBar.fillStyle(0x00ffff);
        this.energyBar.fillRect(50, 38, 160 * ratio, 14);
    }

    createInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
            a: this.input.keyboard.addKey('A'),
            d: this.input.keyboard.addKey('D'),
            w: this.input.keyboard.addKey('W'),
            s: this.input.keyboard.addKey('S'),
            z: this.input.keyboard.addKey('Z'),
            x: this.input.keyboard.addKey('X'),
            space: this.input.keyboard.addKey('SPACE'),
            esc: this.input.keyboard.addKey('ESC'),
        };

        this.keys.esc.on('down', () => {
            this.hideBarrier();
            this.autoSave();
            this.scene.start('MenuScene');
        });
    }

    createCamera() {
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
        this.cameras.main.setBounds(0, 0, 6400, 640);
        this.physics.world.setBounds(0, 0, 6400, 640);
    }

    update(time, delta) {
        if (this.isDead) return;

        this.updatePlayer(delta);
        this.updatePlayerAnimation();
        this.updateEnemies();
        this.updateKatana();
        this.updateEnergy(delta);
        this.checkDeath();
        this.updateBoss(time, delta);

        if (this.player.x > 5500 && !this.bossActive && !this.bossDefeated) {
            this.triggerBossFight();
        }
    }

    updatePlayer(delta) {
        const onGround = this.player.body.touching.down || this.player.body.blocked.down;

        if (this.isAttacking) return;

        if (this.keys.s.isDown && onGround && !this.isAttacking) {
            if (!this.playerBlocking && this.energy > 5) {
                this.playerBlocking = true;
                this.player.setVelocityX(0);
                this.playerState = 'block';
                this.player.anims.play('player_block');
                this.showBarrier();
            }
        } else if (this.playerBlocking) {
            this.playerBlocking = false;
            this.hideBarrier();
        }

        if (this.playerBlocking) {
            this.player.setVelocityX(0);
            this.energy = Math.max(0, this.energy - 40 * (delta / 1000));
            this.updateEnergyBar();
            if (this.energy <= 0) {
                this.playerBlocking = false;
                this.hideBarrier();
            }
            return;
        }

        if (this.keys.a.isDown || this.cursors.left.isDown) {
            this.player.setVelocityX(-240);
            this.facingRight = false;
            this.player.setFlipX(true);
        } else if (this.keys.d.isDown || this.cursors.right.isDown) {
            this.player.setVelocityX(240);
            this.facingRight = true;
            this.player.setFlipX(false);
        } else {
            this.player.setVelocityX(0);
        }

        if ((this.keys.w.isDown || this.cursors.up.isDown || this.keys.space.isDown) && onGround) {
            this.player.setVelocityY(-480);
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.z)) {
            this.katanaAttack();
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.x)) {
            this.pistolShoot();
        }
    }

    updatePlayerAnimation() {
        if (this.isAttacking) return;

        if (this.playerBlocking) {
            if (this.playerState !== 'block') {
                this.playerState = 'block';
                this.player.anims.play('player_block');
            }
            return;
        }

        const onGround = this.player.body.touching.down || this.player.body.blocked.down;
        const isMoving = Math.abs(this.player.body.velocity.x) > 10;

        if (!onGround) {
            if (this.player.body.velocity.y < 0) {
                if (this.playerState !== 'jump') {
                    this.playerState = 'jump';
                    this.player.anims.play('player_jump');
                }
            } else {
                if (this.playerState !== 'jump') {
                    this.playerState = 'jump';
                    this.player.anims.play('player_jump');
                }
            }
        } else if (isMoving) {
            if (this.playerState !== 'walk') {
                this.playerState = 'walk';
                this.player.anims.play('player_walk');
            }
        } else {
            if (this.playerState !== 'idle') {
                this.playerState = 'idle';
                this.player.anims.play('player_idle');
            }
        }
    }

    katanaAttack() {
        if (this.attackCooldown || this.energy < 15) return;

        this.attackCooldown = true;
        this.isAttacking = true;
        this.energy -= 15;
        this.updateEnergyBar();

        this.player.setVelocityX(0);
        this.playerState = 'attack';
        this.player.anims.play('player_attack');

        this.tweens.add({
            targets: this.player,
            scaleX: this.facingRight ? 4.3 : 3.7,
            duration: 50,
            yoyo: true,
        });

        const slashX = this.facingRight ? this.player.x + 60 : this.player.x - 60;
        const slash = this.add.image(slashX, this.player.y, 'katana_slash');
        slash.setScale(3, 2);
        slash.setAlpha(0.9);
        slash.setTint(0x00ffff);

        if (!this.facingRight) {
            slash.setFlipX(true);
        }

        slash.setBlendMode(Phaser.BlendModes.ADD);

        this.katanaZone.setPosition(slashX, this.player.y);
        this.katanaZone.body.enable = true;

        this.tweens.add({
            targets: slash,
            alpha: 0,
            scaleX: slash.scaleX * 1.5,
            scaleY: slash.scaleY * 1.5,
            duration: 200,
            onComplete: () => {
                slash.destroy();
                this.katanaZone.body.enable = false;
                this.isAttacking = false;
                this.playerState = 'idle';
                this.player.setScale(4);
            },
        });

        this.time.delayedCall(350, () => {
            this.attackCooldown = false;
        });
    }

    pistolShoot() {
        if (this.shootCooldown || this.energy < 8) return;

        this.shootCooldown = true;
        this.energy -= 8;
        this.updateEnergyBar();

        this.tweens.add({
            targets: this.player,
            x: this.player.x + (this.facingRight ? -8 : 8),
            duration: 40,
            yoyo: true,
            ease: 'Power2',
        });

        const dir = this.facingRight ? 1 : -1;
        const bullet = this.bullets.create(
            this.player.x + dir * 30,
            this.player.y - 10,
            'bullet'
        );
        bullet.setScale(3);
        bullet.setVelocityX(600 * dir);
        bullet.setGravityY(0);
        bullet.setBlendMode(Phaser.BlendModes.ADD);

        this.createMuzzleFlash(this.player.x + dir * 20, this.player.y - 10, 0xffff00);

        this.time.delayedCall(1500, () => {
            if (bullet.active) bullet.destroy();
        });

        this.time.delayedCall(250, () => {
            this.shootCooldown = false;
        });
    }

    createMuzzleFlash(x, y, color) {
        const flash = this.add.circle(x, y, 6, color, 0.8);
        flash.setBlendMode(Phaser.BlendModes.ADD);
        flash.setDepth(20);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 2,
            duration: 100,
            onComplete: () => flash.destroy(),
        });
    }

    showBarrier() {
        if (this.barrierGraphic) return;
        this.barrierGraphic = this.add.graphics();
        this.barrierGraphic.setDepth(15);
        this.barrierTween = this.tweens.add({
            targets: { pulse: 0 },
            pulse: 1,
            duration: 600,
            yoyo: true,
            repeat: -1,
            onUpdate: (tween, target) => {
                if (!this.playerBlocking || !this.barrierGraphic) return;
                this.barrierGraphic.clear();
                const alpha = 0.15 + target.pulse * 0.15;
                this.barrierGraphic.lineStyle(2, 0x00ffff, alpha + 0.2);
                this.barrierGraphic.strokeCircle(this.player.x, this.player.y, 40 + target.pulse * 5);
                this.barrierGraphic.fillStyle(0x00ffff, alpha * 0.3);
                this.barrierGraphic.fillCircle(this.player.x, this.player.y, 38 + target.pulse * 5);
            },
        });
    }

    hideBarrier() {
        if (this.barrierTween) {
            this.barrierTween.stop();
            this.barrierTween = null;
        }
        if (this.barrierGraphic) {
            this.barrierGraphic.destroy();
            this.barrierGraphic = null;
        }
    }

    updateKatana() {
        if (this.isAttacking && this.facingRight) {
            this.katanaZone.setPosition(this.player.x + 60, this.player.y);
        } else if (this.isAttacking) {
            this.katanaZone.setPosition(this.player.x - 60, this.player.y);
        }
    }

    updateEnergy(delta) {
        if (this.energy < this.maxEnergy) {
            this.energy = Math.min(this.maxEnergy, this.energy + 12 * (delta / 1000));
            this.updateEnergyBar();
        }
    }

    updateEnemies() {
        this.enemies.getChildren().forEach(enemy => {
            if (!enemy.active) return;

            if (enemy.enemyType === 'drone') {
                const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
                if (dist < 300) {
                    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                    enemy.setVelocity(
                        Math.cos(angle) * 50,
                        Math.sin(angle) * 30
                    );
                } else {
                    enemy.setVelocity(
                        Math.sin(this.time.now * 0.002 + enemy.x) * 40,
                        Math.cos(this.time.now * 0.003 + enemy.x) * 20
                    );
                }
            }

            if (enemy.enemyType === 'bot') {
                enemy.setFlipX(enemy.direction > 0);
            }
        });
    }

    onPlayerTouchEnemy(player, enemy) {
        if (this.isDead) return;

        if (this.playerBlocking) {
            this.showDamageText(player.x, player.y - 40, 'BLOCKED', '#00ffff');
            const dir = player.x < enemy.x ? -1 : 1;
            enemy.setVelocityX(200 * dir);
            enemy.setVelocityY(-150);
            return;
        }

        if (this.playerInvulnerable) return;

        this.health -= 20;
        this.updateHealthBar();
        this.playerInvulnerable = true;

        const dir = player.x < enemy.x ? -1 : 1;
        player.setVelocityX(200 * dir);
        player.setVelocityY(-200);

        this.cameras.main.flash(150, 255, 0, 0, false);

        this.tweens.add({
            targets: this.player,
            tint: 0xff0000,
            duration: 50,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                this.player.clearTint();
                this.playerInvulnerable = false;
            },
        });

        this.showDamageText(player.x, player.y - 40, '-20 HP', '#ff0033');
    }

    onBulletHitEnemy(bullet, enemy) {
        const damage = 15;
        enemy.hp -= damage;
        bullet.destroy();

        this.showDamageText(enemy.x, enemy.y - 20, `-${damage}`, '#ffff00');

        enemy.setTintFill(0xffffff);
        this.tweens.add({
            targets: enemy,
            x: enemy.x + (enemy.x > this.player.x ? 20 : -20),
            duration: 80,
            yoyo: false,
            onComplete: () => {
                if (enemy.active) enemy.clearTint();
            },
        });

        if (enemy.hp <= 0) {
            this.killEnemy(enemy);
        }
    }

    onKatanaHitEnemy(zone, enemy) {
        const damage = 35;
        enemy.hp -= damage;

        this.showDamageText(enemy.x, enemy.y - 20, `-${damage}`, '#00ffff');

        enemy.setTintFill(0x00ffff);
        const dir = enemy.x > this.player.x ? 1 : -1;
        this.tweens.add({
            targets: enemy,
            x: enemy.x + 80 * dir,
            y: enemy.y - 40,
            duration: 150,
            ease: 'Power2',
            onComplete: () => {
                if (enemy.active) enemy.clearTint();
            },
        });
        enemy.setVelocityX(300 * dir);
        enemy.setVelocityY(-150);

        if (enemy.hp <= 0) {
            this.killEnemy(enemy);
        }
    }

    killEnemy(enemy) {
        const points = enemy.enemyType === 'drone' ? 20 : 50;
        this.score += points;
        this.scoreText.setText(`SCORE: ${this.score}`);

        this.showDamageText(enemy.x, enemy.y - 30, `+${points}`, '#00ff41');

        for (let i = 0; i < 12; i++) {
            const particle = this.add.circle(
                enemy.x + Phaser.Math.Between(-10, 10),
                enemy.y + Phaser.Math.Between(-10, 10),
                Phaser.Math.Between(2, 5),
                Phaser.Utils.Array.GetRandom([0x00ffff, 0xff00ff, 0xffff00])
            );
            particle.setBlendMode(Phaser.BlendModes.ADD);
            particle.setDepth(15);
            this.tweens.add({
                targets: particle,
                x: particle.x + Phaser.Math.Between(-60, 60),
                y: particle.y + Phaser.Math.Between(-80, 20),
                alpha: 0,
                scale: 0,
                duration: Phaser.Math.Between(300, 600),
                ease: 'Power2',
                onComplete: () => particle.destroy(),
            });
        }

        this.tweens.add({
            targets: enemy,
            alpha: 0,
            scale: 2,
            duration: 200,
            onComplete: () => {
                if (enemy.patrolTimer) enemy.patrolTimer.destroy();
                enemy.destroy();
            },
        });
    }

    showDamageText(x, y, text, color) {
        const dmg = this.add.text(x, y, text, {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 2,
        }).setOrigin(0.5).setDepth(30);

        this.tweens.add({
            targets: dmg,
            y: y - 40,
            alpha: 0,
            scale: 1.3,
            duration: 800,
            ease: 'Power2',
            onComplete: () => dmg.destroy(),
        });
    }

    checkDeath() {
        if (this.health <= 0) {
            this.isDead = true;
            this.health = 0;
            this.updateHealthBar();
            this.hideBarrier();
            this.cameras.main.shake(300, 0.02);
            this.cameras.main.fade(1000, 255, 0, 0);

            this.tweens.add({
                targets: this.player,
                alpha: 0,
                y: this.player.y - 30,
                duration: 500,
            });

            this.time.delayedCall(1500, () => {
                this.scene.start('GameOverScene', {
                    score: this.score,
                    save: this.save,
                });
            });
        }
    }

    autoSave() {
        this.save.score = this.score;
        this.save.health = this.health;
        this.save.x = this.player.x;
        this.save.y = this.player.y;
        SaveSystem.saveGame(this.save);
    }

    // ========== BOSS ==========

    generateBossTextures() {
        const bp = {
            'M': 0x556677, 'D': 0x3a3a4a, 'W': 0x445566,
            'E': 0xff0033, 'A': 0x00ffff, 'S': 0x333344,
            'H': 0x443333, 'F': 0xff6600, 'Y': 0xffff00,
            'R': 0xff0033, 'G': 0x2a2a3a, 'B': 0x334455,
        };

        this.makePixelArt('boss_idle', 48, 36, [
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '..............HHH.................................',
            '.............HHHHH.................................',
            '............HHHHHHH.........WWW...................',
            '...........MMMMMMMMM........WWWW..................',
            '..........MMMMMMMMMMM.......WWWW..................',
            '..........MMMMMMMMMMMMM.......WW.................',
            '..........MMMMMMMMMMMMM..........................',
            '..........MMMMMEMMMMM............................',
            '..........MMMMMMMMMMMM...........................',
            '..........MMMMMMMMMMMMM..........................',
            '...AA....MMMMMMMMMMMMMMddd.......................',
            '..AAAAA..MMMMMMMMMMMMMMMddddd....................',
            '..AAAAAAADDDDDDDDDDDDDDDddddd...................',
            '..AAAAA..MMMMMMMMMMMMMMMddddd....................',
            '...AA....MMMMMMMMMMMMMMddd.......................',
            '..........MMMMMMMMMMMMM..........................',
            '..........MMMMMMMMMMMM...........................',
            '..........MMMMMMMMMMM............................',
            '...........MMMMMMMMM.............................',
            '............MMMMMMM..............................',
            '.............MMMMM...............................',
            '.............MMMM.................................',
            '.............MM..MM...............................',
            '.............MM..MM...............................',
            '.............SS..SS...............................',
            '.............SS..SS...............................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
        ], bp);

        this.makePixelArt('boss_fire', 48, 36, [
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '..............HHH.................................',
            '.............HHHHH.................................',
            '............HHHHHHH.........WWW...................',
            '...........MMMMMMMMM........WWWW..................',
            '..........MMMMMMMMMMM.......WWWW..................',
            '..........MMMMMMMMMMMMM.......WW.................',
            '..........MMMMMMMMMMMMM..........................',
            '..........MMMMMEMMMMM............................',
            '..........MMMMMMMMMMMMFFY........................',
            '..........MMMMMMMMMMMMMFFY.......................',
            '...AA....MMMMMMMMMMMMMMFFY.......................',
            '..AAAAA..MMMMMMMMMMMMMMMFFY......................',
            '..AAAAAAADDDDDDDDDDDDDDDFFY.....................',
            '..AAAAA..MMMMMMMMMMMMMMMFFY......................',
            '...AA....MMMMMMMMMMMMMMFFY.......................',
            '..........MMMMMMMMMMMMMFFY.......................',
            '..........MMMMMMMMMMMMFFY........................',
            '..........MMMMMMMMMMM............................',
            '...........MMMMMMMMM.............................',
            '............MMMMMMM..............................',
            '.............MMMMM...............................',
            '.............MMMM.................................',
            '.............MM..MM...............................',
            '.............MM..MM...............................',
            '.............SS..SS...............................',
            '.............SS..SS...............................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
        ], bp);

        this.makePixelArt('boss_charge', 48, 36, [
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '..............HHH.................................',
            '.............HHHHH.................................',
            '............HHHHHHH.........WWWW..................',
            '...........MMMMMMMMM........WWWWW.................',
            '..........MMMMMMMMMMM.......WWWWW.................',
            '.........MMMMMMMMMMMMM.......WWWWW................',
            '.........MMMMMMMMMMMMMM..........................',
            '.........MMMMMEMMMMMMMM..........................',
            '.........MMMMMMMMMMMMMMM........................',
            '.........MMMMMMMMMMMMMMMM.......................',
            '..AA....MMMMMMMMMMMMMMMMMddd....................',
            '.AAAAA..MMMMMMMMMMMMMMMMMMddddd.................',
            '.AAAAAAADDDDDDDDDDDDDDDDDddddd................',
            '.AAAAA..MMMMMMMMMMMMMMMMMddddd.................',
            '..AA....MMMMMMMMMMMMMMMMMddd....................',
            '.........MMMMMMMMMMMMMMMM.......................',
            '.........MMMMMMMMMMMMMMM........................',
            '.........MMMMMMMMMMMMM..........................',
            '..........MMMMMMMMMMM...........................',
            '...........MMMMMMMMM............................',
            '............MMMMMMM.............................',
            '.............MMMMM..............................',
            '.............MM..MM..............................',
            '.............SS..SS..............................',
            '.............SS..SS..............................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
            '................................................',
        ], bp);

        this.makePixelArt('boss_fireball', 10, 10, [
            '...YYYY...',
            '..YFFFYY..',
            '.YFFFFFFY.',
            'YFFFFFFFFY',
            'FFFFFFFFFY',
            'FFFFFFFFFY',
            'YFFFFFFFFY',
            '.YFFFFFFY.',
            '..YFFFYY..',
            '...YYYY...',
        ], { 'Y': 0xffff00, 'F': 0xff6600 });

        this.makePixelArt('boss_fireball2', 10, 10, [
            '...RRRR...',
            '..RFFFRY..',
            '.RFFFFFFY.',
            'RFFFFFFFYR',
            'FFFFFFFYYR',
            'FFFFFFFYYR',
            'RFFFFFFFYR',
            '.RFFFFFFY.',
            '..RFFFRY..',
            '...RRRR...',
        ], { 'R': 0xff0033, 'F': 0xff6600, 'Y': 0xffff00 });
    }

    createBoss() {
        this.bossActive = false;
        this.bossDefeated = false;
        this.bossPhase = 1;
        this.bossHP = 500;
        this.bossMaxHP = 500;
        this.bossAttackCooldown = 0;
        this.bossCharging = false;
        this.bossInvulnerable = false;
        this.bossX = 6000;
        this.bossBaseY = 440;

        this.boss = this.physics.add.sprite(this.bossX, this.bossBaseY, 'boss_idle');
        this.boss.setScale(5);
        this.boss.setDepth(8);
        this.boss.body.setAllowGravity(false);
        this.boss.body.setImmovable(true);
        this.boss.body.setSize(30, 24);
        this.boss.body.setOffset(10, 6);

        this.bossFireballs = this.physics.add.group({ allowGravity: false });
        this.physics.add.overlap(this.bossFireballs, this.player, this.onBossFireHit, null, this);
        this.physics.add.overlap(this.player, this.boss, this.onPlayerTouchBoss, null, this);

        this.physics.add.overlap(this.bullets, this.boss, (boss, bullet) => {
            if (!this.bossActive) return;
            bullet.destroy();
            this.bossTakeDamage(30);
        }, null, this);

        this.physics.add.overlap(this.katanaZone, this.boss, () => {
            if (!this.bossActive) return;
            this.bossTakeDamage(20);
        }, null, this);

        this.bossHPBarBg = this.add.graphics().setScrollFactor(0).setDepth(52).setAlpha(0);
        this.bossHPBar = this.add.graphics().setScrollFactor(0).setDepth(53).setAlpha(0);
        this.bossNameText = this.add.text(480, 45, '// MCH-DRAgon MK.IV //', {
            fontSize: '14px', fontFamily: 'Courier New, monospace', color: CYBER.colors.textRed,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(53).setAlpha(0);
    }

    showBossHP() {
        this.tweens.add({ targets: [this.bossHPBarBg, this.bossHPBar, this.bossNameText], alpha: 1, duration: 500 });
    }

    updateBossHPBar() {
        this.bossHPBarBg.clear();
        this.bossHPBarBg.fillStyle(0x000000, 0.7);
        this.bossHPBarBg.fillRoundedRect(240, 58, 480, 20, 4);
        this.bossHPBarBg.lineStyle(1, 0xff0033, 0.5);
        this.bossHPBarBg.strokeRoundedRect(240, 58, 480, 20, 4);

        this.bossHPBar.clear();
        const ratio = Math.max(0, this.bossHP / this.bossMaxHP);
        const color = ratio > 0.5 ? 0xff0033 : ratio > 0.25 ? 0xff6600 : 0xffff00;
        this.bossHPBar.fillStyle(color);
        this.bossHPBar.fillRoundedRect(242, 60, 476 * ratio, 16, 3);
    }

    triggerBossFight() {
        if (this.bossActive || this.bossDefeated) return;
        this.bossActive = true;

        this.cameras.main.stopFollow();
        this.cameras.main.pan(6000, 320, 1500, 'Power2');

        this.time.delayedCall(1500, () => {
            this.cameras.main.setBounds(5400, 0, 1000, 640);
            this.physics.world.setBounds(5400, 0, 1000, 640);

            this.boss.setAlpha(0);
            this.boss.x = 6500;
            this.tweens.add({
                targets: this.boss,
                x: 6100,
                alpha: 1,
                duration: 1000,
                ease: 'Power2',
                onComplete: () => {
                    this.showBossHP();
                    this.updateBossHPBar();
                    this.bossAttackCooldown = 2000;
                    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
                    this.cameras.main.setBounds(5400, 0, 1000, 640);
                    this.physics.world.setBounds(5400, 0, 1000, 640);
                },
            });

            this.cameras.main.shake(500, 0.01);
        });
    }

    updateBoss(time, delta) {
        if (!this.bossActive || this.bossDefeated || !this.boss.active) return;

        const dx = this.player.x - this.boss.x;
        this.boss.setFlipX(dx > 0);

        const targetY = this.bossBaseY + Math.sin(time * 0.002) * 15;
        this.boss.y += (targetY - this.boss.y) * 0.02;

        if (this.bossHP <= this.bossMaxHP * 0.6 && this.bossPhase === 1) {
            this.bossPhase = 2;
            this.bossPhaseTransition(2);
        }
        if (this.bossHP <= this.bossMaxHP * 0.3 && this.bossPhase === 2) {
            this.bossPhase = 3;
            this.bossPhaseTransition(3);
        }

        this.bossAttackCooldown -= delta;
        if (this.bossAttackCooldown <= 0 && !this.bossCharging) {
            this.bossChooseAttack();
        }
    }

    bossPhaseTransition(phase) {
        this.bossInvulnerable = true;
        this.cameras.main.shake(300, 0.02);

        this.tweens.add({
            targets: this.boss,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 4,
            onComplete: () => {
                this.boss.setAlpha(1);
                this.bossInvulnerable = false;
            },
        });

        const phaseText = phase === 2 ? '// PHASE 2: ENRAGED //' : '// PHASE 3: CRITICAL //';
        const txt = this.add.text(480, 320, phaseText, {
            fontSize: '22px', fontFamily: 'Courier New, monospace',
            color: '#ff0033', fontStyle: 'bold',
            stroke: '#000000', strokeThickness: 3,
        }).setOrigin(0.5).setDepth(60);

        this.tweens.add({
            targets: txt,
            alpha: 0, y: 280,
            duration: 1500, delay: 800,
            onComplete: () => txt.destroy(),
        });
    }

    bossChooseAttack() {
        const attacks = ['fireball'];
        if (this.bossPhase >= 2) attacks.push('charge');
        if (this.bossPhase >= 3) attacks.push('rain');

        const attack = Phaser.Utils.Array.GetRandom(attacks);

        switch (attack) {
            case 'fireball': this.bossFireBreath(); break;
            case 'charge': this.bossCharge(); break;
            case 'rain': this.bossFireRain(); break;
        }

        const baseDelay = this.bossPhase === 1 ? 2500 : this.bossPhase === 2 ? 1800 : 1200;
        this.bossAttackCooldown = baseDelay + Phaser.Math.Between(0, 800);
    }

    bossFireBreath() {
        if (!this.boss.active) return;
        this.boss.setTexture('boss_fire');

        const dir = this.player.x < this.boss.x ? -1 : 1;
        const baseX = this.boss.x + dir * 80;
        const baseY = this.boss.y;

        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 200, () => {
                if (!this.boss.active) return;
                const fb = this.bossFireballs.create(baseX, baseY, 'boss_fireball');
                fb.setScale(2);
                fb.setVelocityX(350 * dir);
                fb.setVelocityY(Phaser.Math.Between(-80, 80));
                fb.setBlendMode(Phaser.BlendModes.ADD);
                fb.setAngle(Phaser.Math.Between(0, 360));
                fb.damage = 25;

                this.tweens.add({
                    targets: fb,
                    angle: fb.angle + 360 * dir,
                    duration: 1500,
                });

                this.time.delayedCall(2000, () => {
                    if (fb.active) fb.destroy();
                });
            });
        }

        this.time.delayedCall(600, () => {
            if (this.boss.active) this.boss.setTexture('boss_idle');
        });
    }

    bossCharge() {
        if (!this.boss.active || this.bossCharging) return;
        this.bossCharging = true;
        this.boss.setTexture('boss_charge');

        const dir = this.player.x < this.boss.x ? -1 : 1;

        this.tweens.add({
            targets: this.boss,
            x: this.boss.x - dir * 100,
            duration: 400,
            ease: 'Power2',
            yoyo: false,
        });

        this.time.delayedCall(500, () => {
            if (!this.boss.active) return;
            this.cameras.main.shake(200, 0.015);
            this.tweens.add({
                targets: this.boss,
                x: this.boss.x + dir * 500,
                duration: 500,
                ease: 'Power3',
                onComplete: () => {
                    this.bossCharging = false;
                    this.boss.setTexture('boss_idle');
                    this.boss.x = Phaser.Math.Clamp(this.boss.x, 5600, 6350);
                },
            });
        });
    }

    bossFireRain() {
        if (!this.boss.active) return;
        this.boss.setTexture('boss_fire');

        for (let i = 0; i < 5; i++) {
            this.time.delayedCall(i * 300, () => {
                if (!this.boss.active) return;
                const fx = this.player.x + Phaser.Math.Between(-200, 200);
                const fb = this.bossFireballs.create(fx, -20, 'boss_fireball2');
                fb.setScale(2);
                fb.setVelocityY(300);
                fb.setVelocityX(Phaser.Math.Between(-30, 30));
                fb.setBlendMode(Phaser.BlendModes.ADD);
                fb.damage = 20;

                this.tweens.add({
                    targets: fb,
                    angle: 720,
                    duration: 2000,
                });

                this.time.delayedCall(3000, () => {
                    if (fb.active) fb.destroy();
                });
            });
        }

        this.time.delayedCall(600, () => {
            if (this.boss.active) this.boss.setTexture('boss_idle');
        });
    }

    onBossFireHit(player, fireball) {
        if (this.isDead || !this.bossActive) return;
        if (this.playerBlocking) {
            this.showDamageText(player.x, player.y - 40, 'BLOCKED', '#00ffff');
            fireball.destroy();
            return;
        }
        if (this.playerInvulnerable) return;
        fireball.destroy();
        this.playerTakeDamage(20);
    }

    onPlayerTouchBoss(player, boss) {
        if (this.isDead || !this.bossActive) return;
        if (this.playerBlocking) {
            this.showDamageText(player.x, player.y - 40, 'BLOCKED', '#00ffff');
            return;
        }
        if (this.playerInvulnerable) return;
        this.playerTakeDamage(this.bossCharging ? 40 : 15);
    }

    playerTakeDamage(amount) {
        this.health -= amount;
        this.updateHealthBar();
        this.playerInvulnerable = true;

        const dir = this.boss && this.boss.active ? (this.player.x < this.boss.x ? -1 : 1) : 1;
        this.player.setVelocityX(200 * dir);
        this.player.setVelocityY(-200);

        this.cameras.main.flash(150, 255, 0, 0, false);

        this.tweens.add({
            targets: this.player,
            alpha: 0.3,
            duration: 80,
            yoyo: true,
            repeat: 4,
            onComplete: () => {
                this.player.setAlpha(1);
                this.playerInvulnerable = false;
            },
        });

        this.showDamageText(this.player.x, this.player.y - 40, `-${amount} HP`, '#ff0033');
    }

    bossTakeDamage(damage) {
        if (this.bossInvulnerable || !this.bossActive || this.bossDefeated) return;

        this.bossHP -= damage;
        this.updateBossHPBar();

        this.showDamageText(this.boss.x, this.boss.y - 40, `-${damage}`, '#00ffff');

        this.tweens.add({
            targets: this.boss,
            tint: 0x00ffff,
            duration: 50,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                if (this.boss.active) this.boss.clearTint();
            },
        });

        if (this.bossHP <= 0) {
            this.bossDeath();
        }
    }

    bossDeath() {
        this.bossDefeated = true;
        this.bossActive = false;
        this.score += 500;
        this.scoreText.setText(`SCORE: ${this.score}`);

        this.showDamageText(this.boss.x, this.boss.y - 60, '+500', '#00ff41');

        this.bossFireballs.getChildren().forEach(fb => {
            if (fb.active) fb.destroy();
        });

        this.cameras.main.shake(500, 0.03);
        this.cameras.main.fade(2000, 255, 255, 255);

        for (let i = 0; i < 20; i++) {
            this.time.delayedCall(i * 100, () => {
                const px = this.boss.x + Phaser.Math.Between(-60, 60);
                const py = this.boss.y + Phaser.Math.Between(-40, 40);
                for (let j = 0; j < 4; j++) {
                    const particle = this.add.circle(
                        px + Phaser.Math.Between(-10, 10),
                        py + Phaser.Math.Between(-10, 10),
                        Phaser.Math.Between(3, 8),
                        Phaser.Utils.Array.GetRandom([0x00ffff, 0xff00ff, 0xffff00, 0xff6600])
                    );
                    particle.setBlendMode(Phaser.BlendModes.ADD);
                    particle.setDepth(25);
                    this.tweens.add({
                        targets: particle,
                        x: particle.x + Phaser.Math.Between(-80, 80),
                        y: particle.y + Phaser.Math.Between(-100, 30),
                        alpha: 0,
                        scale: 0,
                        duration: Phaser.Math.Between(400, 800),
                        onComplete: () => particle.destroy(),
                    });
                }
            });
        }

        this.tweens.add({
            targets: this.boss,
            alpha: 0,
            scaleX: 0.5,
            scaleY: 0.5,
            angle: 45,
            duration: 1500,
            ease: 'Power2',
            onComplete: () => {
                this.boss.destroy();
            },
        });

        this.tweens.add({
            targets: [this.bossHPBarBg, this.bossHPBar, this.bossNameText],
            alpha: 0,
            duration: 1000,
            delay: 1000,
        });

        this.time.delayedCall(3000, () => {
            this.scene.start('VictoryScene', { score: this.score, save: this.save });
        });
    }
}
