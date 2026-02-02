/**
 * API 服务
 * 与后端 FastAPI 通信
 */
import Taro from '@tarojs/taro'

// 后端 API 地址 (根据环境自动切换)
const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? 'https://api.dexu-ai.com/api/v1'  // 生产环境请替换为实际域名
    : 'http://localhost:8000/api/v1'

interface AnalysisResult {
    transcript: string
    knowledge_points: Array<{
        name: string
        mastery_level: number
        is_mentioned: boolean
        is_correct: boolean
    }>
    coverage_rate: number
    logic_score: number
    laofu_feedback: string
}

/**
 * 上传音频进行费曼分析
 */
export async function uploadAudio(
    filePath: string,
    topic: string
): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
        Taro.uploadFile({
            url: `${API_BASE_URL}/feynman/upload-audio`,
            filePath,
            name: 'audio',
            formData: {
                topic
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    try {
                        const data = JSON.parse(res.data)
                        resolve(data)
                    } catch (e) {
                        reject(new Error('解析响应失败'))
                    }
                } else {
                    reject(new Error(`请求失败: ${res.statusCode}`))
                }
            },
            fail: (err) => {
                reject(new Error(err.errMsg || '上传失败'))
            }
        })
    })
}

/**
 * 自由录音模式上传 - LLM自动识别知识点
 */
export async function freeUploadAudio(
    filePath: string,
    grade: string,
    subject: string,
    textbook: string
): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
        Taro.uploadFile({
            url: `${API_BASE_URL}/feynman/free-upload`,
            filePath,
            name: 'audio',
            formData: {
                grade,
                subject,
                textbook
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    try {
                        const data = JSON.parse(res.data)
                        resolve(data)
                    } catch (e) {
                        reject(new Error('解析响应失败'))
                    }
                } else {
                    reject(new Error(`请求失败: ${res.statusCode}`))
                }
            },
            fail: (err) => {
                reject(new Error(err.errMsg || '上传失败'))
            }
        })
    })
}


/**
 * 分析文本（测试用）
 */
export async function analyzeText(
    topic: string,
    transcript: string
): Promise<AnalysisResult> {
    const res = await Taro.request({
        url: `${API_BASE_URL}/feynman/analyze-text`,
        method: 'POST',
        header: {
            'Content-Type': 'application/json'
        },
        data: {
            topic,
            transcript
        }
    })

    if (res.statusCode === 200) {
        return res.data as AnalysisResult
    }

    throw new Error(`请求失败: ${res.statusCode}`)
}

/**
 * 获取历史记录
 */
export async function getHistory(): Promise<any[]> {
    const res = await Taro.request({
        url: `${API_BASE_URL}/history`,
        method: 'GET'
    })

    if (res.statusCode === 200) {
        return res.data as any[]
    }

    throw new Error(`请求失败: ${res.statusCode}`)
}
