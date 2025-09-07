import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function categorizePost(content: string, title: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant that categorizes educational content. 
          Analyze the given post and categorize it into one or more of these categories:
          - AI Course: Educational content about AI concepts, tutorials, courses
          - Essay: Opinion pieces, analysis, research papers
          - Technical Document: Code examples, technical guides, documentation
          - Discussion: Questions, debates, general discussions
          - Resource: Useful links, tools, datasets
          - News: Latest updates, announcements, news
          
          Return only the category names, separated by commas if multiple.`
        },
        {
          role: "user",
          content: `Title: ${title}\nContent: ${content}`
        }
      ],
      max_tokens: 100,
      temperature: 0.3,
    })

    const categories = response.choices[0]?.message?.content?.split(',').map(c => c.trim()) || ['Discussion']
    return categories
  } catch (error) {
    console.error('Error categorizing post:', error)
    return ['Discussion']
  }
}

export async function generateDailySummary(communityId: string, posts: any[]): Promise<string> {
  try {
    const postSummaries = posts.map(post => 
      `- ${post.title} (${post.type}): ${post.content?.substring(0, 200)}...`
    ).join('\n')

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant that creates daily summaries for an AI learning community. 
          Create a comprehensive summary of the day's posts, highlighting key topics, insights, and resources shared.
          Make it engaging and educational, focusing on what the community learned and discussed.`
        },
        {
          role: "user",
          content: `Here are today's posts from the AI learning community:\n\n${postSummaries}`
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    })

    return response.choices[0]?.message?.content || 'No summary available for today.'
  } catch (error) {
    console.error('Error generating daily summary:', error)
    return 'Unable to generate summary at this time.'
  }
}

export async function findRelevantResources(topic: string): Promise<any[]> {
  try {
    // This would integrate with external APIs to find relevant resources
    // For now, we'll return a mock response
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant that finds relevant educational resources. 
          Given a topic, suggest 3-5 relevant resources including:
          - Online courses
          - Research papers
          - Tutorials
          - Tools
          - Books
          
          Return as JSON array with title, description, url, and type fields.`
        },
        {
          role: "user",
          content: `Find resources for: ${topic}`
        }
      ],
      max_tokens: 300,
      temperature: 0.5,
    })

    const content = response.choices[0]?.message?.content
    try {
      return JSON.parse(content || '[]')
    } catch {
      return []
    }
  } catch (error) {
    console.error('Error finding resources:', error)
    return []
  }
}
