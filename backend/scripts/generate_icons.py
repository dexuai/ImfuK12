from PIL import Image, ImageDraw, ImageFont
import os

ICONS_DIR = r"d:\ANTI项目\ImfuK12\miniprogram\src\assets\icons"
os.makedirs(ICONS_DIR, exist_ok=True)

COLORS = {
    'home': '#1890FF',
    'home-active': '#40a9ff',
    'history': '#999999', 
    'history-active': '#1890FF'
}

TEXTS = {
    'home': '🏠',
    'home-active': '🏠',
    'history': '📜',
    'history-active': '📜'
}

SIZE = (64, 64)

def create_icon(name, color, text):
    img = Image.new('RGBA', SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 简单的圆角矩形背景（仅active状态）
    if 'active' in name:
        # 填充一些颜色
        pass
    
    # 绘制文字（作为图标）
    # 由于没有中文字体，使用简单形状代替
    if 'home' in name:
        # 画房子
        draw.polygon([(32, 10), (10, 30), (54, 30)], fill=color)
        draw.rectangle([(15, 30), (49, 54)], fill=color)
    elif 'history' in name:
        # 画时钟/列表
        draw.rectangle([(15, 10), (49, 54)], outline=color, width=3)
        draw.line([(25, 20), (40, 20)], fill=color, width=3)
        draw.line([(25, 32), (40, 32)], fill=color, width=3)
        draw.line([(25, 44), (40, 44)], fill=color, width=3)

    img.save(os.path.join(ICONS_DIR, f"{name}.png"))
    print(f"Generated {name}.png")

for name, color in COLORS.items():
    create_icon(name, color, TEXTS[name])
