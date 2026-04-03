import { supabase } from '../lib/supabase';
import { Post } from '../types';

export class PostService {
  static async getPosts(limit: number = 20, userId?: string, authorId?: string): Promise<any[]> {
    let query = supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (authorId) {
      query = query.eq('user_id', authorId);
    }

    const { data: postsData, error: postsError } = await query;

    if (postsError) throw postsError;
    if (!postsData) return [];

    const postIds = postsData.map(p => p.id);

    const [likesData, commentsData, userLikesData] = await Promise.all([
      supabase.from('post_likes').select('post_id').in('post_id', postIds),
      supabase.from('post_comments').select('*, profiles(*)').in('post_id', postIds).order('created_at', { ascending: true }),
      userId ? supabase.from('post_likes').select('post_id').in('post_id', postIds).eq('user_id', userId) : Promise.resolve({ data: [] })
    ]);

    return postsData.map(post => {
      const postLikes = likesData?.data?.filter(l => l.post_id === post.id) || [];
      const postComments = commentsData?.data?.filter(c => c.post_id === post.id) || [];
      const isLiked = !!userLikesData?.data?.find(l => l.post_id === post.id);

      return {
        ...post,
        likes_count: postLikes.length,
        comments_count: postComments.length,
        is_liked: isLiked,
        comments: postComments
      };
    });
  }

  static async createPost(post: Omit<Post, 'id' | 'created_at'>): Promise<Post> {
    const { data, error } = await supabase
      .from('posts')
      .insert(post)
      .select('*, profiles(*)')
      .single();

    if (error) throw error;
    return data;
  }

  static async updatePost(postId: string, content: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .update({ content })
      .eq('id', postId);

    if (error) throw error;
  }

  static async deletePost(postId: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);

    if (error) throw error;
  }

  static async likePost(postId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('post_likes')
      .insert({ post_id: postId, user_id: userId });

    if (error) throw error;
  }

  static async unlikePost(postId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  static async addComment(postId: string, userId: string, content: string): Promise<void> {
    const { error } = await supabase
      .from('post_comments')
      .insert({ post_id: postId, user_id: userId, content });

    if (error) throw error;
  }

  static async deleteComment(commentId: string): Promise<void> {
    const { error } = await supabase
      .from('post_comments')
      .delete()
      .eq('id', commentId);

    if (error) throw error;
  }
}
