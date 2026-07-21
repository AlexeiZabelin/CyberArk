class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(CYBER.colors.bgDark);
        this.createBackground();

        // Title
        const title = this.add.text(W / 2, 120, 'CYBERARK', {
            fontSize: '72px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textCyan,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.tweens.add({
            targets: title,
            alpha: { from: 0.7, to: 1 },
            duration: 1200,
            yoyo: true,
            repeat: -1,
        });

        // Subtitle
        this.add.text(W / 2, 175, '// NEON UNDERGROUND //', {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textMagenta,
        }).setOrigin(0.5);

        // Horizontal neon line
        const line = this.add.graphics();
        line.lineStyle(1, CYBER.colors.neonCyan, 0.6);
        line.lineBetween(W / 2 - 180, 200, W / 2 + 180, 200);

        // Buttons
        const hasSaves = SaveSystem.hasAnySave();
        const buttons = [
            { text: '[ НОВАЯ ИГРА ]', color: CYBER.colors.neonGreen, action: () => this.startNewGame() },
            { text: '[ ПРОДОЛЖИТЬ ]', color: hasSaves ? CYBER.colors.neonCyan : CYBER.colors.neonRed, action: () => this.continueGame() },
            { text: '[ ЗАГРУЗИТЬ ИГРУ ]', color: hasSaves ? CYBER.colors.neonYellow : CYBER.colors.neonRed, action: () => this.loadGame() },
            { text: '[ ВЫХОД ]', color: CYBER.colors.neonRed, action: () => this.exitGame() },
        ];

        buttons.forEach((btn, i) => {
            const y = 280 + i * 70;
            const text = this.add.text(W / 2, y, btn.text, {
                fontSize: '22px',
                fontFamily: 'Courier New, monospace',
                color: Phaser.Display.Color.IntegerToColor(btn.color).rgba,
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            // Hover glow
            text.on('pointerover', () => {
                text.setScale(1.1);
                text.setShadow(0, 0, Phaser.Display.Color.IntegerToColor(btn.color).rgba, 12, true, true);
            });

            text.on('pointerout', () => {
                text.setScale(1.0);
                text.setShadow(0, 0, null, 0);
            });

            text.on('pointerdown', btn.action);
        });

        // Footer
        this.add.text(W / 2, H - 30, 'v0.1 // BUILD 2026.07.20', {
            fontSize: '11px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textDim,
        }).setOrigin(0.5);

        // Scanline effect
        this.createScanlines();
    }

    createBackground() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const g = this.add.graphics();

        // Grid lines
        g.lineStyle(1, 0x00ffff, 0.04);
        for (let x = 0; x < W; x += 40) {
            g.lineBetween(x, 0, x, H);
        }
        for (let y = 0; y < H; y += 40) {
            g.lineBetween(0, y, W, y);
        }

        // Random neon dots
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, W);
            const y = Phaser.Math.Between(0, H);
            const colors = [0x00ffff, 0xff00ff, 0xff1493, 0x00ff41];
            const c = Phaser.Utils.Array.GetRandom(colors);
            g.fillStyle(c, Phaser.Math.FloatBetween(0.1, 0.3));
            g.fillRect(x, y, 2, 2);
        }
    }

    createScanlines() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const g = this.add.graphics();
        g.fillStyle(0x000000, 0.08);
        for (let y = 0; y < H; y += 3) {
            g.fillRect(0, y, W, 1);
        }
        g.setDepth(100);
    }

    startNewGame() {
        this.scene.start('CharacterScene');
    }

    continueGame() {
        const save = SaveSystem.loadLatest();
        if (save) {
            this.scene.start('GameScene', { save: save });
        } else {
            this.showNotification('НЕТ СОХРАНЕНИЙ');
        }
    }

    loadGame() {
        const saves = SaveSystem.getAllSaves();
        if (saves.length === 0) {
            this.showNotification('НЕТ СОХРАНЕНИЙ');
            return;
        }
        this.scene.start('GameScene', { save: saves[0] });
    }

    exitGame() {
        this.showNotification('ДО СЛЕДУЮЩЕГО ВСТРЕЧИ...');
        this.time.delayedCall(1500, () => {
            window.close();
        });
    }

    showNotification(msg) {
        const W = this.cameras.main.width;
        const notif = this.add.text(W / 2, 500, msg, {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textRed,
            backgroundColor: '#110000',
            padding: { x: 16, y: 8 },
        }).setOrigin(0.5).setDepth(200);

        this.tweens.add({
            targets: notif,
            alpha: 0,
            duration: 2000,
            delay: 800,
            onComplete: () => notif.destroy(),
        });
    }
}
