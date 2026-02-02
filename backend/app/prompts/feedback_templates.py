"""
反馈生成 Prompt 模板
根据不同场景生成不同风格的反馈
"""
from typing import List, Dict


def get_feedback_prompt(
    topic: str,
    transcript: str,
    knowledge_points: List[Dict],
    coverage_rate: float,
    logic_score: float
) -> str:
    """
    构建反馈生成的用户消息
    
    根据覆盖率和逻辑得分选择不同的反馈模板
    """
    
    # 分析知识点情况
    mentioned_points = [p for p in knowledge_points if p.get("is_mentioned", False)]
    correct_points = [p for p in mentioned_points if p.get("is_correct", True)]
    incorrect_points = [p for p in mentioned_points if not p.get("is_correct", True)]
    
    # 确定反馈类型
    if coverage_rate >= 0.8 and logic_score >= 0.8:
        feedback_type = "excellent"
    elif coverage_rate >= 0.5 and logic_score >= 0.5:
        feedback_type = "good_with_gaps"
    elif logic_score < 0.5:
        feedback_type = "logic_issues"
    else:
        feedback_type = "needs_improvement"
    
    # 构建提示
    prompt = f"""## 学生讲解情况

**主题**: {topic}

**讲解内容**:
"{transcript}"

**分析结果**:
- 覆盖率: {coverage_rate * 100:.0f}%
- 逻辑得分: {logic_score * 100:.0f}%
- 提及的知识点: {len(mentioned_points)} 个
- 正确理解的: {len(correct_points)} 个
- 有误解的: {len(incorrect_points)} 个

**知识点详情**:
"""
    
    for point in knowledge_points:
        status = "✓ 正确" if point.get("is_correct", True) else "✗ 有误"
        if not point.get("is_mentioned", False):
            status = "⚠ 未提及"
        mastery = point.get("mastery_level", 0) * 100
        prompt += f"- {point.get('name', '未知')}: {status} (掌握度 {mastery:.0f}%)\n"
    
    # 添加反馈指导
    prompt += f"""
**反馈类型**: {feedback_type}

请以老傅的身份，根据以上分析结果给出反馈：
1. 先肯定学生做得好的地方
2. 指出需要改进的地方（如有）
3. 给出下一步的学习建议
4. 用一个引导性问题结束，让学生继续思考

记住：不要直接给答案，要像工程师一样引导孩子拆解问题。
"""
    
    return prompt


# 示例反馈模板（供参考）
FEEDBACK_EXAMPLES = {
    "excellent": """
嘿，漂亮！你把"{topic}"的核心逻辑讲得很清楚。

老傅注意到你把{key_points}这几个点都串起来了，逻辑很顺。
这就是工程师思维的力量——先搭框架，再填细节。

来，给老傅再讲讲：如果{extension_question}？
""",
    
    "good_with_gaps": """
嗯，思路对！你把{covered_points}讲得不错。

不过老傅发现你漏了一个关键"零件"——{missing_point}。
咱们补上这块，整个系统就完整了。

试试看：{guide_question}？
""",
    
    "logic_issues": """
别急，老傅感觉这里有点绕。

你说"{student_statement}"——咱们来验证一下这个想法。
如果{variable}变化了，结果会怎样？

拿张纸，咱们画个图，把这个逻辑链捋一捋？
""",
    
    "needs_improvement": """
嘿，能开口讲就已经很棒了！很多人连这一步都不敢迈。

做研发时我们也经常卡住，换个角度就通了。
咱们从最基础的开始——{basic_concept}是什么意思？

先把这块搞清楚，后面就顺了。
"""
}
