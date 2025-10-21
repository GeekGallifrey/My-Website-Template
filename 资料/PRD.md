
# 用户需求分析



# 产品设计


# 定价方案


# 技术栈


nextjs+tailwindcss+typescript
supabase+cloudflare+vercel




### api：
免费用户使用：https://kie.ai/sora-2
付费用户使用：https://fal.ai/explore/sora-2

免费用户只有文生视频和图生视频，付费用户还可以有高级版的，以及支持视频生视频


sora不管是fal.ai还是kie.ai都有4种，一种是普通的，一种是pro


### kie.ai api调用


#### text to video

请求例子Post：
const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    model: 'sora-2-text-to-video',
    callBackUrl: 'https://your-domain.com/api/callback',
    input: {
      "prompt": "A professor stands at the front of a lively classroom, enthusiastically giving a lecture. On the blackboard behind him are colorful chalk diagrams. With an animated gesture, he declares to the students: “Sora 2 is now available on Kie AI, making it easier than ever to create stunning videos.” The students listen attentively, some smiling and taking notes.",
      "aspect_ratio": "landscape",
      "remove_watermark": true
    }
  })
});

const result = await response.json();
console.log(result);

post返回：


{
  "ok": true,
  "status": 200,
  "statusText": "OK",
  "headers": {
    "content-type": "application/json;charset=UTF-8"
  },
  "data": {
    "code": 200,
    "msg": "success",
    "data": {
      "taskId": "c0ba4648ad8154f61cf0db120c486c9f",
      "recordId": "c0ba4648ad8154f61cf0db120c486c9f"
    }
  }
}



get请求例子：
const response = await fetch('https://api.kie.ai/api/v1/jobs/recordInfo?taskId=task_12345678', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY'
  }
});

const result = await response.json();
console.log(result);

get成功的话返回：
{
  "code": 200,
  "message": "success",
  "data": {
    "taskId": "task_12345678",
    "model": "sora-2-text-to-video",
    "state": "success",
    "param": "{\"model\":\"sora-2-text-to-video\",\"callBackUrl\":\"https://your-domain.com/api/callback\",\"input\":{\"prompt\":\"A professor stands at the front of a lively classroom, enthusiastically giving a lecture. On the blackboard behind him are colorful chalk diagrams. With an animated gesture, he declares to the students: “Sora 2 is now available on Kie AI, making it easier than ever to create stunning videos.” The students listen attentively, some smiling and taking notes.\",\"aspect_ratio\":\"landscape\",\"remove_watermark\":true}}",
    "resultJson": "{\"resultUrls\":[\"https://example.com/generated-image.jpg\"],\"resultWaterMarkUrls\":[\"https://example.com/generated-watermark-image.jpg\"]}",
    "failCode": "",
    "failMsg": "",
    "completeTime": 1698765432000,
    "createTime": 1698765400000,
    "updateTime": 1698765432000
  }
}


真实例子：
taskid=c0ba4648ad8154f61cf0db120c486c9f

{
  "ok": true,
  "status": 200,
  "statusText": "OK",
  "headers": {
    "content-type": "application/json;charset=UTF-8"
  },
  "data": {
    "code": 200,
    "msg": "success",
    "data": {
      "taskId": "c0ba4648ad8154f61cf0db120c486c9f",
      "model": "sora-2-text-to-video",
      "state": "success",
      "param": "{\"input\":{\"remove_watermark\":true,\"aspect_ratio\":\"landscape\",\"prompt\":\"A professor stands at the front of a lively classroom, enthusiastically giving a lecture. On the blackboard behind him are colorful chalk diagrams. With an animated gesture, he declares to the students: \\\"Sora 2 is now available on Kie AI, making it easier than ever to create stunning videos.\\\" The students listen attentively, some smiling and taking notes.\"},\"model\":\"sora-2-text-to-video\"}",
      "resultJson": "{\"resultWaterMarkUrls\":[\"https://tempfile.aiquickdraw.com/f/c0ba4648ad8154f61cf0db120c486c9f/7da2c4c2-fe9a-46b3-9bb1-98dbb3fc3d06.mp4\"],\"resultUrls\":[\"https://tempfile.aiquickdraw.com/f/c0ba4648ad8154f61cf0db120c486c9f/22ae242d-9b09-4e0b-af6e-1e9de65beb0c.mp4\"]}",
      "failCode": "",
      "failMsg": "",
      "costTime": 192,
      "completeTime": 1760536874000,
      "createTime": 1760536681000
    }
  }
}


请求体结构：
Request Body Structure
{
  "model": "string",
  "callBackUrl": "string (optional)",
  "input": {
    // Input parameters based on form configuration
  }
}


输入格式input:
{
  "remove_watermark": true,
  "aspect_ratio": "landscape",
  "prompt": "A man stands at the front of a bank, enthusiastically giving a lecture. On the blackboard behind him are colorful chalk diagrams. With an animated gesture, he declares to the students: “Sora 2 is now available , making it easier than ever to create stunning videos.” The students listen attentively, some smiling and taking notes."
}
model: sora-2-text-to-video

输出格式output:
{
  "resultUrls": [
    "https://tempfile.aiquickdraw.com/f/8c216d0822a838bd078a126f8d554b5c/17e1d35b-4f7f-4fad-8aab-990d028d7bcd.mp4"
  ]
}

kie.ai的后台可以看到
Task ID

#### pro text to video

请求例子：
const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    model: 'sora-2-pro-text-to-video',
    callBackUrl: 'https://your-domain.com/api/callback',
    input: {
      "prompt": "a happy dog running in the garden",
      "aspect_ratio": "landscape",
      "n_frames": "10",
      "size": "high",
      "remove_watermark": true
    }
  })
});

const result = await response.json();
console.log(result);


Callback Notifications：
成功例子
{
    "code": 200,
    "data": {
        "completeTime": 1755599644000,
        "consumeCredits": 100,
        "costTime": 8,
        "createTime": 1755599634000,
        "model": "sora-2-pro-text-to-video",
        "param": "{\"callBackUrl\":\"https://your-domain.com/api/callback\",\"model\":\"sora-2-pro-text-to-video\",\"input\":{\"prompt\":\"a happy dog running in the garden\",\"aspect_ratio\":\"landscape\",\"n_frames\":\"10\",\"size\":\"high\",\"remove_watermark\":true}}",
        "remainedCredits": 2510330,
        "resultJson": "{\"resultUrls\":[\"https://example.com/generated-image.jpg\"],\"resultWaterMarkUrls\":[\"https://example.com/generated-watermark-image.jpg\"]}",
        "state": "success",
        "taskId": "e989621f54392584b05867f87b160672",
        "updateTime": 1755599644000
    },
    "msg": "Playground task completed successfully."
}


callback失败例子
{
    "code": 501,
    "data": {
        "completeTime": 1755597081000,
        "consumeCredits": 0,
        "costTime": 0,
        "createTime": 1755596341000,
        "failCode": "500",
        "failMsg": "Internal server error",
        "model": "sora-2-pro-text-to-video",
        "param": "{\"callBackUrl\":\"https://your-domain.com/api/callback\",\"model\":\"sora-2-pro-text-to-video\",\"input\":{\"prompt\":\"a happy dog running in the garden\",\"aspect_ratio\":\"landscape\",\"n_frames\":\"10\",\"size\":\"high\",\"remove_watermark\":true}}",
        "remainedCredits": 2510430,
        "state": "fail",
        "taskId": "bd3a37c523149e4adf45a3ddb5faf1a8",
        "updateTime": 1755597097000
    },
    "msg": "Playground task failed."
}



输入
{
  "prompt": "a happy dog running in the garden",
  "aspect_ratio": "portrait",
  "n_frames": "10",
  "size": "high",
  "remove_watermark": true
}

格式：
prompt:string*
aspect_ratio:string (portrait | landscape)
n_frames:string (10 | 15)
size:string (standard | high)
remove_watermark:


{
  "resultUrls": [
    "https://file.aiquickdraw.com/custom-page/akr/section-images/1760182741759dipnk388.mp4"
  ]
}


#### image to video

input:
{
  "prompt": "A claymation conductor passionately leads a claymation orchestra, while the entire group joyfully sings in chorus the phrase: “Sora 2 is now available on Kie AI.",
  "image_urls": [
    "https://file.aiquickdraw.com/custom-page/akr/section-images/17594315607644506ltpf.jpg"
  ],
  "aspect_ratio": "landscape",
  "remove_watermark": true
}

格式：
prompt:
string*
image_urls:
array*
aspect_ratio:
string (portrait | landscape)
remove_watermark:
boolean

output:
{
  "resultUrls": [
    "https://file.aiquickdraw.com/custom-page/akr/section-images/1759431520451z8pcjrkk.mp4"
  ]
}

#### pro image to video
{
  "aspect_ratio": "landscape",
  "n_frames": "10",
  "size": "standard",
  "remove_watermark": true,
  "prompt": "jjjjjjj ijjjjj",
  "image_urls": [
    "https://tempfile.aiquickdraw.com/kieai/file/kie-ai/1760374645800uwbm7hj4.png"
  ]
}

格式：
prompt:
string*
image_urls:
array*
aspect_ratio:
string (portrait | landscape)
n_frames:
string (10 | 15)
size:
string (standard | high)
remove_watermark:
boolean

####  sora-watermark-remover

https://kie.ai/sora-2?model=sora-watermark-remover

{
  "video_url": "https://sora.chatgpt.com/p/s_68e83bd7eee88191be79d2ba7158516f"
}

{
  "resultUrls": [
    "https://file.aiquickdraw.com/custom-page/akr/section-images/1760183775820t7ja5v5r.mp4"
  ]
}


终端测试：
peng@GallifreydeMacBook-Air soravideo % curl -X POST "https://api.kie.ai/api/v1/jobs/createTask" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 9b10d79c3a86dba4e03339322109a197" \
  -d '{
    "model": "sora-watermark-remover",
    "callBackUrl": "https://your-domain.com/api/callback",
    "input": {
      "video_url": "https://sora.chatgpt.com/p/s_68e83bd7eee88191be79d2ba7158516f"
    }
}'
{"code":200,"msg":"success","data":{"taskId":"44e639c3f536ce12fa31d816974f1195","recordId":"44e639c3f536ce12fa31d816974f1195"}}%                                                    
peng@GallifreydeMacBook-Air soravideo % curl -X GET "https://api.kie.ai/api/v1/jobs/recordInfo?taskId=44e639c3f536ce12fa31d816974f1195" \
  -H "Authorization: Bearer 9b10d79c3a86dba4e03339322109a197"
{"code":200,"msg":"success","data":{"taskId":"44e639c3f536ce12fa31d816974f1195","model":"sora-watermark-remover","state":"success","param":"{\"input\":{\"video_url\":\"https://sora.chatgpt.com/p/s_68e83bd7eee88191be79d2ba7158516f\"},\"callBackUrl\":\"https://your-domain.com/api/callback\",\"model\":\"sora-watermark-remover\"}","resultJson":"{\"resultUrls\":[\"https://tempfile.aiquickdraw.com/soraWaterRemover/1760678368368-nsvip1qkoqc.\"]}","failCode":null,"failMsg":null,"costTime":2,"completeTime":1760678369211,"createTime":1760678366945}}%     

### fal ai的sora2调用
#### text to video
https://fal.ai/models/fal-ai/sora-2/text-to-video/api#schema-input


#### pro text to video
https://fal.ai/models/fal-ai/sora-2/text-to-video/pro/api#schema

#### image to video
https://fal.ai/models/fal-ai/sora-2/image-to-video/api#schema

{
  "prompt": "Front-facing 'invisible' action-cam on a skydiver in freefall above bright clouds; camera locked on his face. He speaks over the wind with clear lipsync: 'This is insanely fun! You've got to try it—book a tandem and go!' Natural wind roar, voice close-mic'd and slightly compressed so it's intelligible. Midday sun, goggles and jumpsuit flutter, altimeter visible, parachute rig on shoulders. Energetic but stable framing with subtle shake; brief horizon roll. End on first tug of canopy and wind noise dropping.",
  "resolution": "auto",
  "aspect_ratio": "auto",
  "duration": 4,
  "image_url": "https://storage.googleapis.com/falserverless/example_inputs/sora-2-i2v-input.png"
}

{
  "name": "ValidationError",
  "status": 422,
  "body": {
    "detail": [
      {
        "loc": [
          "body",
          "prompt"
        ],
        "msg": "The content could not be processed because it contained material flagged by a content checker.",
        "type": "content_policy_violation",
        "url": "https://docs.fal.ai/errors#content_policy_violation",
        "input": "Front-facing 'invisible' action-cam on a skydiver in freefall above bright clouds; camera locked on his face. He speaks over the wind with clear lipsync: 'This is insanely fun! You've got to try it—book a tandem and go!' Natural wind roar, voice close-mic'd and slightly compressed so it's intelligible. Midday sun, goggles and jumpsuit flutter, altimeter visible, parachute rig on shoulders. Energetic but stable framing with subtle shake; brief horizon roll. End on first tug of canopy and wind noise dropping."
      }
    ]
  }
}

#### pro imgae to video
https://fal.ai/models/fal-ai/sora-2/image-to-video/pro

#### video to video
https://fal.ai/models/fal-ai/sora-2/video-to-video/remix

# 网站结构

工具站2.0模式

首页
工具页：ai video generator、image to video、text to video 刚好按照哥飞的 不仅要在AI Video Generator 页面提供两种功能，还要在Image to Video 页面 和 Text to Video 页面 分别提供对应的功能，而不是链接到AI Video Generator 页面。
价格页面
文章页面
法规页面
用户管理后台




我来举个例子把
AI Video Generator
这个需求，其实具体实现分为两个
Text to Video 和 Image to Video

而我们调查会发现，三个词都是有人搜索的，我们想要为三个词都各自做一个页面。

那么 AI Video Generator 页面，就可以提供 Text to Video 和 Image to Video 两个功能，整个页面围绕着 AI Video Generator 和 AI Video Creator 和 AI Video Maker 等关键词去写，同时也可以提到，你有 Text to Video 和 Image to Video 两个功能，分别可以实现什么样的功能，用在哪些常经理。

然后在 Image to Video 页面，你主要提供 Image to Video 功能，同时给出 Text to Video 的入口链接，方便页面切换。
这个页面，主要围绕 Image to Video 去写内容，但同时覆盖 Photo to Video，Picture to Video，Make Video  from Image 等关键词去写。

Text to Video 页面同理。


# 网页结构

## 落地页
hero:采用视频作为背景，


# seo规划
