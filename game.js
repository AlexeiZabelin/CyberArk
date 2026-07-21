const CYBER = {
    colors: {
        bgDark: 0x05050f,
        bgPanel: 0x0a0a1a,
        bgPanelLight: 0x12122a,
        neonCyan: 0x00ffff,
        neonMagenta: 0xff00ff,
        neonPink: 0xff1493,
        neonGreen: 0x00ff41,
        neonYellow: 0xffff00,
        neonOrange: 0xff6600,
        neonRed: 0xff0033,
        textWhite: '#e0e0ff',
        textDim: '#6666aa',
        textCyan: '#00ffff',
        textMagenta: '#ff00ff',
        textGreen: '#00ff41',
        textRed: '#ff0033',
        textYellow: '#ffff00',
    },
    pixel: 4
};

const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 640,
    parent: 'game-container',
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 900 },
            debug: false
        }
    },
    scene: [BootScene, MenuScene, CharacterScene, GameScene, GameOverScene, VictoryScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);
