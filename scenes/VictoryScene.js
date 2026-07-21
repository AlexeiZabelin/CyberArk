class VictoryScene extends Phaser.Scene {
    constructor() {
        super('VictoryScene');
    }

    init(data) {
        this.score = data.score || 0;
        this.save = data.save || {};
    }

    create() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(0x000811);
        this.cameras.main.fadeIn(1000, 255, 255, 255);

        const bg = this.add.graphics();
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, W);
            const y = Phaser.Math.Between(0, H);
            const color = Phaser.Utils.Array.GetRandom([0x00ffff, 0xff00ff, 0xffff00, 0xff0033]);
            bg.fillStyle(color, 0.3);
            bg.fillCircle(x, y, Phaser.Math.Between(1, 3));
        }

        this.add.text(W / 2, 120, 'MISSION COMPLETE', {
            fontSize: '48px',
            fontFamily: 'Courier New, monospace',
            color: '#00ffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        this.add.text(W / 2, 200, '// SYSTEM STATUS: ALL THREATS ELIMINATED //', {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: '#00ff41',
        }).setOrigin(0.5);

        const statsText = [
            `FINAL SCORE: ${this.score}`,
            `OPERATIVE: ${this.save.name || 'RUNNER'}`,
            `LEVEL: ${this.save.currentLevel || 'SECTOR-7G'}`,
            '',
            'Mechanical Dragon MK.IV: DESTROYED',
            'Facility Integrity: RESTORED',
        ].join('\n');

        this.add.text(W / 2, 320, statsText, {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: '#e0e0e0',
            lineSpacing: 8,
            align: 'center',
        }).setOrigin(0.5);

        const glitch = this.add.text(W / 2, 420, '> DATA UPLOADING TO NEXUS..._', {
            fontSize: '14px',
            fontFamily: 'Courier New, monospace',
            color: '#ff00ff',
        }).setOrigin(0.5);

        this.time.addEvent({
            delay: 500,
            callback: () => {
                glitch.visible = !glitch.visible;
            },
            loop: true,
        });

        const newGameBtn = this.createButton(W / 2 - 120, 500, 'NEW GAME', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                SaveSystem.deleteSave(1);
                this.scene.start('CharacterScene');
            });
        });

        const menuBtn = this.createButton(W / 2 + 120, 500, 'MAIN MENU', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('MenuScene');
            });
        });

        this.tweens.add({
            targets: [newGameBtn, menuBtn],
            alpha: { from: 0, to: 1 },
            y: { from: 510, to: 500 },
            duration: 800,
            delay: 1500,
            ease: 'Power2',
        });
    }

    createButton(x, y, text, callback) {
        const btn = this.add.graphics();
        btn.fillStyle(0x00ffff, 0.15);
        btn.fillRoundedRect(x - 100, y - 22, 200, 44, 6);
        btn.lineStyle(1, 0x00ffff, 0.8);
        btn.strokeRoundedRect(x - 100, y - 22, 200, 44, 6);

        const txt = this.add.text(x, y, text, {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: '#00ffff',
        }).setOrigin(0.5);

        const hitArea = this.add.zone(x, y, 200, 44).setInteractive({ useHandCursor: true });
        hitArea.on('pointerover', () => {
            btn.clear();
            btn.fillStyle(0x00ffff, 0.3);
            btn.fillRoundedRect(x - 100, y - 22, 200, 44, 6);
            btn.lineStyle(2, 0x00ffff, 1);
            btn.strokeRoundedRect(x - 100, y - 22, 200, 44, 6);
            txt.setColor('#ffffff');
        });
        hitArea.on('pointerout', () => {
            btn.clear();
            btn.fillStyle(0x00ffff, 0.15);
            btn.fillRoundedRect(x - 100, y - 22, 200, 44, 6);
            btn.lineStyle(1, 0x00ffff, 0.8);
            btn.strokeRoundedRect(x - 100, y - 22, 200, 44, 6);
            txt.setColor('#00ffff');
        });
        hitArea.on('pointerdown', callback);

        return btn;
    }
}
