class CharacterScene extends Phaser.Scene {
    constructor() {
        super('CharacterScene');
    }

    create() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        this.cameras.main.setBackgroundColor(CYBER.colors.bgDark);

        // Character config
        this.charConfig = {
            name: 'RUNNER',
            colors: {
                hair: '#ff00ff',
                skin: '#e8b87a',
                eyes: '#00ffff',
                outfit: '#1a1a3e',
                accent: '#ff00ff',
            },
        };

        this.colorOptions = {
            hair: ['#ff00ff', '#00ffff', '#ffff00', '#ff1493', '#00ff41', '#ffffff', '#ff4444', '#4444ff'],
            skin: ['#e8b87a', '#c68642', '#8d5524', '#ffdbac', '#f1c27d', '#d2a679'],
            eyes: ['#00ffff', '#ff00ff', '#00ff41', '#ffff00', '#ff0033', '#ffffff'],
            outfit: ['#1a1a3e', '#0a2a0a', '#2a0a0a', '#2a2a0a', '#0a1a2a', '#1a0a2a', '#333344', '#111122'],
            accent: ['#ff00ff', '#00ffff', '#ffff00', '#ff1493', '#00ff41', '#ff6600'],
        };

        this.colorIndex = { hair: 0, skin: 0, eyes: 0, outfit: 0, accent: 0 };
        this.currentProperty = 'hair';
        this.propertyKeys = ['hair', 'skin', 'eyes', 'outfit', 'accent'];
        this.propertyIndex = 0;

        this.createBackground();
        this.createUI();
        this.createPreview();
        this.updatePreview();
    }

    createBackground() {
        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const g = this.add.graphics();

        g.lineStyle(1, 0x00ffff, 0.03);
        for (let x = 0; x < W; x += 40) {
            g.lineBetween(x, 0, x, H);
        }
        for (let y = 0; y < H; y += 40) {
            g.lineBetween(0, y, W, y);
        }
    }

    createUI() {
        const W = this.cameras.main.width;

        // Title
        this.add.text(W / 2, 40, '// СОЗДАНИЕ ПЕРСОНАЖА //', {
            fontSize: '28px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textCyan,
        }).setOrigin(0.5);

        // Name input area
        this.add.text(100, 100, 'ИМЯ:', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textMagenta,
        });

        this.nameDisplay = this.add.text(220, 100, this.charConfig.name, {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textWhite,
            backgroundColor: '#111122',
            padding: { x: 8, y: 4 },
        }).setInteractive({ useHandCursor: true });

        this.nameDisplay.on('pointerdown', () => this.editName());

        // Name edit hint
        this.add.text(100, 130, '← клавиши A-Z, BACKSPACE →', {
            fontSize: '11px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textDim,
        });

        // Color properties
        const labels = {
            hair: 'ВОЛОСЫ',
            skin: 'КОЖА',
            eyes: 'ГЛАЗА',
            outfit: 'ОДЕЖДА',
            accent: 'АКЦЕНТ',
        };

        this.propButtons = {};
        this.colorButtons = {};

        this.propertyKeys.forEach((key, i) => {
            const y = 180 + i * 55;

            // Property label
            const btn = this.add.text(100, y, `▸ ${labels[key]}`, {
                fontSize: '18px',
                fontFamily: 'Courier New, monospace',
                color: key === this.currentProperty ? CYBER.colors.textCyan : CYBER.colors.textDim,
            }).setInteractive({ useHandCursor: true });

            btn.on('pointerdown', () => {
                this.currentProperty = key;
                this.propertyIndex = i;
                this.updatePropertyHighlight();
            });

            this.propButtons[key] = btn;

            // Color swatches
            this.colorButtons[key] = [];
            this.colorOptions[key].forEach((col, ci) => {
                const sx = 320 + ci * 38;
                const swatch = this.add.rectangle(sx, y + 8, 24, 24, Phaser.Display.Color.HexStringToColor(col).color)
                    .setStrokeStyle(2, 0x444466)
                    .setInteractive({ useHandCursor: true });

                swatch.on('pointerdown', () => {
                    this.charConfig.colors[key] = col;
                    this.colorIndex[key] = ci;
                    this.updateSwatchHighlights(key);
                    this.updatePreview();
                });

                this.colorButtons[key].push(swatch);
            });

            this.updateSwatchHighlights(key);
        });

        // Arrow keys for selection
        this.add.text(100, 470, '[← →] СМЕНИТЬ ЦВЕТ    [↑ ↓] СМЕНИТЬ КАТЕГОРИЮ', {
            fontSize: '13px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textDim,
        });

        // Confirm button
        const confirmBtn = this.add.text(W / 2, 540, '[ НАЧАТЬ ИГРУ ]', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textGreen,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        confirmBtn.on('pointerover', () => {
            confirmBtn.setScale(1.1);
            confirmBtn.setShadow(0, 0, '#00ff41', 12, true, true);
        });
        confirmBtn.on('pointerout', () => {
            confirmBtn.setScale(1.0);
            confirmBtn.setShadow(0, 0, null, 0);
        });
        confirmBtn.on('pointerdown', () => this.confirmCharacter());

        // Back button
        const backBtn = this.add.text(100, 590, '[ НАЗАД ]', {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textRed,
        }).setInteractive({ useHandCursor: true });

        backBtn.on('pointerover', () => backBtn.setScale(1.1));
        backBtn.on('pointerout', () => backBtn.setScale(1.0));
        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

        // Keyboard controls
        this.input.keyboard.on('keydown-LEFT', () => this.changeColor(-1));
        this.input.keyboard.on('keydown-RIGHT', () => this.changeColor(1));
        this.input.keyboard.on('keydown-UP', () => this.changeProperty(-1));
        this.input.keyboard.on('keydown-DOWN', () => this.changeProperty(1));
        this.input.keyboard.on('keydown-ENTER', () => this.confirmCharacter());
        this.input.keyboard.on('keydown-ESC', () => this.scene.start('MenuScene'));
    }

    createPreview() {
        const px = 700;
        const py = 250;

        // Preview panel bg
        const panel = this.add.graphics();
        panel.fillStyle(0x0a0a1a, 0.8);
        panel.fillRoundedRect(px - 80, py - 80, 180, 340, 4);
        panel.lineStyle(1, CYBER.colors.neonCyan, 0.3);
        panel.strokeRoundedRect(px - 80, py - 80, 180, 340, 4);

        this.add.text(px + 10, py - 70, 'ПРЕДПРОСМОТР', {
            fontSize: '11px',
            fontFamily: 'Courier New, monospace',
            color: CYBER.colors.textDim,
        }).setOrigin(0.5);

        // Character parts (pixel art preview)
        this.previewHair = this.add.rectangle(px + 10, py - 10, 40, 12);
        this.previewHead = this.add.rectangle(px + 10, py + 10, 36, 28, 0xe8b87a);
        this.previewEyes = this.add.rectangle(px + 10, py + 6, 6, 6);
        this.previewBody = this.add.rectangle(px + 10, py + 42, 44, 40, 0x1a1a3e);
        this.previewLegs = this.add.rectangle(px + 10, py + 72, 36, 24, 0x111122);
        this.previewAccent = this.add.rectangle(px + 10, py + 38, 46, 4);
    }

    updatePreview() {
        const c = this.charConfig.colors;
        this.previewHair.setFillStyle(Phaser.Display.Color.HexStringToColor(c.hair).color);
        this.previewHead.setFillStyle(Phaser.Display.Color.HexStringToColor(c.skin).color);
        this.previewEyes.setFillStyle(Phaser.Display.Color.HexStringToColor(c.eyes).color);
        this.previewBody.setFillStyle(Phaser.Display.Color.HexStringToColor(c.outfit).color);
        this.previewAccent.setFillStyle(Phaser.Display.Color.HexStringToColor(c.accent).color);
    }

    updatePropertyHighlight() {
        const labels = { hair: 'ВОЛОСЫ', skin: 'КОЖА', eyes: 'ГЛАЗА', outfit: 'ОДЕЖДА', accent: 'АКЦЕНТ' };
        this.propertyKeys.forEach(key => {
            this.propButtons[key].setColor(key === this.currentProperty ? CYBER.colors.textCyan : CYBER.colors.textDim);
            this.propButtons[key].setText(key === this.currentProperty ? `▸ ${labels[key]}` : `  ${labels[key]}`);
        });
    }

    updateSwatchHighlights(key) {
        this.colorButtons[key].forEach((swatch, i) => {
            swatch.setStrokeStyle(i === this.colorIndex[key] ? 3 : 1, i === this.colorIndex[key] ? 0xffffff : 0x444466);
        });
    }

    changeColor(dir) {
        const key = this.propertyKeys[this.propertyIndex];
        const opts = this.colorOptions[key];
        this.colorIndex[key] = (this.colorIndex[key] + dir + opts.length) % opts.length;
        this.charConfig.colors[key] = opts[this.colorIndex[key]];
        this.updateSwatchHighlights(key);
        this.updatePreview();
    }

    changeProperty(dir) {
        this.propertyIndex = (this.propertyIndex + dir + this.propertyKeys.length) % this.propertyKeys.length;
        this.currentProperty = this.propertyKeys[this.propertyIndex];
        this.updatePropertyHighlight();
    }

    editName() {
        let name = this.charConfig.name;
        const maxLength = 12;

        const handleKey = (event) => {
            if (event.key === 'Enter') {
                this.input.keyboard.off('keydown', handleKey);
                this.nameDisplay.setBackgroundColor('#111122');
                return;
            }
            if (event.key === 'Backspace') {
                name = name.slice(0, -1);
            } else if (event.key.length === 1 && name.length < maxLength) {
                name += event.key.toUpperCase();
            }
            this.charConfig.name = name || 'RUNNER';
            this.nameDisplay.setText(this.charConfig.name);
        };

        this.nameDisplay.setBackgroundColor('#1a1a3e');
        this.input.keyboard.on('keydown', handleKey);
    }

    confirmCharacter() {
        const save = SaveSystem.createSave(this.charConfig);
        SaveSystem.saveGame(save);
        this.scene.start('GameScene', { save: save });
    }
}
