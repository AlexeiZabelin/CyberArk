class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    create() {
        this.generateTextures();
        this.scene.start('MenuScene');
    }

    generateTextures() {
        const p = CYBER.pixel;

        // Player body (16x24 pixels, scaled up)
        this.makePixelArt('player_stand', 12, 16, [
            '....CCCC....',
            '...CCCCCC...',
            '..CCHHCCF...',
            '..CCHHCCF...',
            '..CCCCCCFE..',
            '...CCCCC....',
            '..OOOOOOO...',
            '.OOOOOOOOO..',
            'OOO.OOOO.OOO',
            'OOO.OOOO.OOO',
            '.OO.OOOO.OO.',
            '.OO.OOOO.OO.',
            '....OOOO....',
            '....OO.OO...',
            '...SS..SS...',
            '...SS..SS...',
        ], {
            'C': 0x1a1a2e,
            'H': 0xff00ff,
            'F': 0x00ffff,
            'E': 0x00ffff,
            'O': 0x2a1a3e,
            'S': 0x111122,
        });

        // Enemy drone (12x12)
        this.makePixelArt('enemy_drone', 12, 12, [
            '..RRRRRR..',
            '.RRRRRRRR.',
            'RRERRRRERR',
            'RRRRRRRRRR',
            'RRRRRRRRRR',
            '.RRRRRRRR.',
            '..RRRRRR..',
            '...R..R...',
            '..OO..OO..',
            '.OOO..OOO.',
            '.O.O..O.O.',
            '..O....O..',
        ], {
            'R': 0x331111,
            'E': 0xff0033,
            'O': 0x666666,
        });

        // Enemy bot (14x16)
        this.makePixelArt('enemy_bot', 14, 16, [
            '....RRRR....',
            '...RRRRRR...',
            '..RRERRRR...',
            '..RRRRRRRR..',
            '..RRRRRRRR..',
            '...RRRRRR...',
            '..GGGGGGGG..',
            '.GGGGGGGGGG.',
            'GGG.GGGG.GGG',
            'GGG.GGGG.GGG',
            '.GG.GGGG.GG.',
            '....GGGG....',
            '....GG.GG...',
            '...SS..SS...',
            '...SS..SS...',
            '...SS..SS...',
        ], {
            'R': 0x440000,
            'E': 0xff0033,
            'G': 0x222233,
            'S': 0x555566,
        });

        // Ground tile (16x16)
        this.makePixelArt('tile_ground', 16, 16, [
            'GGGGGGGGGGGGGGGG',
            'GGGGGGGGGGGGGGGG',
            'GGGGGCCGGGGGCCGG',
            'GGGCCGGGGGCCGGGG',
            'GGGGGGGGGGGGGGGG',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDEEDDDDDDDDEDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
        ], {
            'G': 0x1a1a2e,
            'C': 0x00ffff,
            'D': 0x0a0a1a,
            'E': 0x00ffff,
        });

        // Platform tile (16x8)
        this.makePixelArt('tile_platform', 16, 8, [
            'CCCCCCCCCCCCCCCC',
            'CCCCCCCCCCCCCCCC',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDD',
        ], {
            'C': 0xff00ff,
            'D': 0x1a0a2e,
        });

        // Bullet (4x4)
        this.makePixelArt('bullet', 4, 4, [
            '..YY',
            'YYYY',
            'YYYY',
            '..YY',
        ], { 'Y': 0xffff00 });

        // Katana slash (32x8)
        this.makePixelArt('katana_slash', 32, 8, [
            '......CCCCCCCCCCCCCCCC........',
            '....CCCCCCCCCCCCCCCCCCCC......',
            '..CCCCCCCCCCCCCCCCCCCCCCCC....',
            'CCCCCCCCCCCCCCCCCCCCCCCCCCCC..',
            'CCCCCCCCCCCCCCCCCCCCCCCCCCCC..',
            '..CCCCCCCCCCCCCCCCCCCCCCCC....',
            '....CCCCCCCCCCCCCCCCCCCC......',
            '......CCCCCCCCCCCCCCCC........',
        ], { 'C': 0x00ffff });

        // Health bar bg
        this.makePixelArt('bar_bg', 100, 12, [
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
        ], { 'D': 0x222233 });
    }

    makePixelArt(key, w, h, rows, palette) {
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
}
