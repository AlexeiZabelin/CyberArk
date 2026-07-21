class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOverScene');
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.save = data.save || null;
    }

    create() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(0x0a0000);

        // Glitch title
        const title = this.add.text(W / 2, 160, 'SYSTEM FAILURE', {
            fontSize: '52px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textRed,
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.tweens.add({
            targets: title,
            x: { from: W / 2 - 3, to: W / 2 + 3 },
            duration: 50,
            yoyo: true,
            repeat: -1,
        });

        // Score
        this.add.text(W / 2, 260, `SCORE: ${this.finalScore}`, {
            fontSize: '28px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textYellow,
        }).setOrigin(0.5);

        // Horizontal line
        const line = this.add.graphics();
        line.lineStyle(1, CYBER.colors.neonRed, 0.4);
        line.lineBetween(W / 2 - 150, 300, W / 2 + 150, 300);

        // Buttons
        const retryBtn = this.add.text(W / 2, 360, '[ ЗАНОВО ]', {
            fontSize: '22px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textGreen,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        retryBtn.on('pointerover', () => retryBtn.setScale(1.1));
        retryBtn.on('pointerout', () => retryBtn.setScale(1.0));
        retryBtn.on('pointerdown', () => {
            if (this.save) {
                this.save.score = 0;
                this.save.health = 100;
                this.save.x = 100;
                this.save.y = 500;
                SaveSystem.saveGame(this.save);
                this.scene.start('GameScene', { save: this.save });
            } else {
                this.scene.start('MenuScene');
            }
        });

        const menuBtn = this.add.text(W / 2, 420, '[ В МЕНЮ ]', {
            fontSize: '22px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textCyan,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        menuBtn.on('pointerover', () => menuBtn.setScale(1.1));
        menuBtn.on('pointerout', () => menuBtn.setScale(1.0));
        menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));

        // Footer
        this.add.text(W / 2, H - 40, '// CONNECTION LOST //', {
            fontSize: '12px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textDim,
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown-ENTER', () => {
            if (this.save) {
                this.save.score = 0;
                this.save.health = 100;
                SaveSystem.saveGame(this.save);
                this.scene.start('GameScene', { save: this.save });
            }
        });
        this.input.keyboard.on('keydown-ESC', () => this.scene.start('MenuScene'));
    }
}
