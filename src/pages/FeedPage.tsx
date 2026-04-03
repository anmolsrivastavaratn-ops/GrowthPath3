import React, { useState, useEffect, useCallback } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Post, Profile } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { useProfile } from '../hooks/useProfile';
import { usePosts } from '../hooks/usePosts';
import { 
  Send, 
  Image as ImageIcon, 
  X, 
  MoreHorizontal, 
  Heart, 
  MessageSquare, 
  Share2, 
  Clock,
  User as UserIcon,
  Loader2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';
import { ThreeDBackground } from '../components/ThreeDBackground';
import { ThreeDCard } from '../components/ThreeDCard';

import { useSocket } from '../context/SocketContext';

type PostWithExtras = Post & {
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  comments?: any[];
};

// Memoized Post Item Component for performance
const PostItem = React.memo(({ 
  post, 
  user, 
  profile, 
  onLike, 
  onShare, 
  onDelete, 
  onUpdate, 
  onComment, 
  onDeleteComment,
  expandedComments, 
  setExpandedComments,
  commentText,
  setCommentText,
  showOptions,
  setShowOptions,
  editingPost,
  startEditing,
  setEditingPost,
  editContent,
  setEditContent
}: { 
  post: PostWithExtras; 
  user: any; 
  profile: Profile | null;
  onLike: (id: string, isLiked: boolean) => void;
  onShare: (post: Post) => void;
  onDelete: (id: string) => void;
  onUpdate: () => void;
  onComment: (id: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  expandedComments: string | null;
  setExpandedComments: (id: string | null) => void;
  commentText: string;
  setCommentText: (text: string) => void;
  showOptions: string | null;
  setShowOptions: (id: string | null) => void;
  editingPost: PostWithExtras | null;
  startEditing: (post: PostWithExtras) => void;
  setEditingPost: (post: PostWithExtras | null) => void;
  editContent: string;
  setEditContent: (text: string) => void;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white border border-slate-200 rounded-[14px] sm:rounded-3xl p-3 sm:p-6 lg:p-8 hover:border-indigo-100/50 transition-all group shadow-sm mx-0"
    >
      <div className="flex items-start justify-between mb-3 sm:mb-6">
        <Link to={`/profile/${post.profiles?.username}`} className="flex items-center gap-2.5 sm:gap-4 group/author">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 group-hover:border-indigo-500/50 transition-all duration-500 shadow-sm">
            {post.profiles?.profile_photo_url ? (
              <img src={post.profiles.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <UserIcon size={18} className="sm:size-6" />
              </div>
            )}
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-[14px] sm:text-base group-hover/author:text-indigo-600 transition-colors tracking-tight">
              {post.profiles?.full_name || post.profiles?.username || 'Anonymous'}
            </h4>
            <div className="flex items-center gap-2 sm:gap-3 text-slate-400 text-[10px] sm:text-[11px] mt-0.5 sm:mt-1 font-medium tracking-tight">
              <span>{formatDistanceToNow(new Date(post.created_at))} ago</span>
              <span className="text-slate-200">•</span>
              <Globe size={10} className="sm:size-3 text-slate-300" />
            </div>
          </div>
        </Link>
        
        {post.user_id === user?.id && (
          <div className="relative">
            <button 
              onClick={() => setShowOptions(showOptions === post.id ? null : post.id)}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all border border-transparent hover:border-slate-200"
            >
              <MoreHorizontal size={16} className="sm:size-5" />
            </button>
            
            <AnimatePresence>
              {showOptions === post.id && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 mt-3 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
                >
                  <button 
                    onClick={() => startEditing(post)}
                    className="w-full px-5 py-3.5 text-left text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center gap-3"
                  >
                    Edit Post
                  </button>
                  <button 
                    onClick={() => onDelete(post.id)}
                    className="w-full px-5 py-3.5 text-left text-xs font-bold uppercase tracking-widest text-red-500/60 hover:bg-red-50 hover:text-red-600 transition-all flex items-center gap-3"
                  >
                    Delete Post
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {editingPost?.id === post.id ? (
          <div className="space-y-3">
              <textarea 
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-6 text-slate-900 outline-none focus:border-indigo-500/50 min-h-[100px] resize-none text-[13px] sm:text-base font-light"
              />
            <div className="flex gap-2">
              <button 
                onClick={onUpdate}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all"
              >
                Save
              </button>
              <button 
                onClick={() => setEditingPost(null)}
                className="px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-slate-200 hover:text-slate-700 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-slate-700 text-[13px] sm:text-[16px] leading-relaxed whitespace-pre-wrap font-normal tracking-normal">
            {post.content}
          </p>
        )}

        {post.image_url && (
          <div className="rounded-xl sm:rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 mt-3 sm:mt-6 shadow-sm">
            {post.media_type === 'video' ? (
              <video src={post.image_url} className="w-full h-auto max-h-[500px] object-contain bg-black" controls loop muted playsInline />
            ) : (
              <img src={post.image_url} alt="" className="w-full h-auto max-h-[500px] object-contain" referrerPolicy="no-referrer" loading="lazy" />
            )}
          </div>
        )}

        {/* Like/Comment Counts */}
        {(post.likes_count > 0 || post.comments_count > 0) && (
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-3 sm:pt-5 pb-1.5 border-b border-slate-100 font-medium">
            <div className="flex items-center gap-1.5">
              {post.likes_count > 0 && (
                <div className="flex items-center gap-1.5">
                  <div className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-indigo-50 flex items-center justify-center">
                    <Heart size={7} className="fill-indigo-500 text-indigo-500 sm:size-2.5" />
                  </div>
                  <span className="text-slate-500">{post.likes_count}</span>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              {post.comments_count > 0 && <span className="text-slate-500">{post.comments_count} comments</span>}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 sm:pt-4 gap-1.5 sm:gap-4">
          <button 
            onClick={() => onLike(post.id, post.is_liked)}
            className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-3 h-9 sm:h-12 rounded-lg sm:rounded-2xl transition-all border border-transparent ${post.is_liked ? 'text-indigo-600 bg-indigo-50 border-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200'}`}
          >
            <Heart size={16} className={`sm:size-5 ${post.is_liked ? 'fill-current' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Like</span>
          </button>
          <button 
            onClick={() => setExpandedComments(expandedComments === post.id ? null : post.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-3 h-9 sm:h-12 rounded-lg sm:rounded-2xl transition-all border border-transparent ${expandedComments === post.id ? 'text-indigo-600 bg-indigo-50 border-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200'}`}
          >
            <MessageSquare size={16} className="sm:size-5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Comment</span>
          </button>
          <button 
            onClick={() => onShare(post)}
            className="flex-1 flex items-center justify-center gap-1.5 sm:gap-3 h-9 sm:h-12 rounded-lg sm:rounded-2xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200"
          >
            <Share2 size={16} className="sm:size-5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Share</span>
          </button>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {expandedComments === post.id && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-3 sm:pt-6 space-y-3 sm:space-y-6 border-t border-slate-100"
            >
              <div className="flex gap-2.5 sm:gap-4 pt-1 sm:pt-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                  {profile?.profile_photo_url ? (
                    <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <UserIcon size={14} className="sm:size-[18px]" />
                    </div>
                  )}
                </div>
                <div className="flex-1 flex gap-2">
                  <input 
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl px-3 sm:px-5 py-2 sm:py-3 text-[12px] sm:text-sm outline-none focus:border-indigo-500/50 transition-all text-slate-900 placeholder:text-slate-400 font-light"
                    onKeyPress={(e) => e.key === 'Enter' && onComment(post.id)}
                  />
                  {commentText.trim() && (
                    <button 
                      onClick={() => onComment(post.id)}
                      className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white rounded-lg sm:rounded-xl hover:bg-indigo-700 transition-all text-[10px] font-bold uppercase tracking-widest shadow-sm"
                    >
                      Post
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3 sm:space-y-6 max-h-[300px] sm:max-h-[400px] overflow-y-auto pr-2 sm:pr-4 custom-scrollbar mt-3 sm:mt-6">
                {post.comments?.map((comment: any) => (
                  <div key={comment.id} className="flex gap-2.5 sm:gap-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 mt-0.5 sm:mt-1 shadow-sm">
                      {comment.profiles?.profile_photo_url ? (
                        <img src={comment.profiles.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserIcon size={14} className="sm:size-[18px]" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="bg-slate-50 p-3 sm:p-5 rounded-2xl sm:rounded-[24px] rounded-tl-none border border-slate-200 relative group/comment">
                        <div className="flex items-center justify-between mb-1 sm:mb-2">
                          <span className="text-[12px] sm:text-sm font-bold text-slate-900 tracking-tight">{comment.profiles?.full_name || comment.profiles?.username}</span>
                          <div className="flex items-center gap-2 sm:gap-3">
                            <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest">{formatDistanceToNow(new Date(comment.created_at))}</span>
                            {comment.user_id === user?.id && (
                              <button 
                                onClick={() => onDeleteComment(post.id, comment.id)}
                                className="opacity-0 group-hover/comment:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                                title="Delete Comment"
                              >
                                <X size={12} className="sm:size-[14px]" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-[12px] sm:text-sm text-slate-600 font-light leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
});

import { PostSkeleton } from '../components/Skeleton';

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const { profile, loading: profileLoading } = useProfile();
  const { 
    posts, 
    loading: postsLoading, 
    createPost, 
    updatePost, 
    deletePost, 
    toggleLike, 
    addComment, 
    deleteComment 
  } = usePosts();

  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [uploading, setUploading] = useState(false);
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [editingPost, setEditingPost] = useState<PostWithExtras | null>(null);
  const [showOptions, setShowOptions] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (window.innerWidth <= 768) {
      window.scrollTo(0, 0);
    }
  }, []);

  const loading = profileLoading || postsLoading;
  const otherOnlineUsers = onlineUsers.filter(u => u.userId !== user?.id);

  const handleLike = React.useCallback(async (postId: string, isLiked: boolean) => {
    if (!user) return toast.error('Please login to like');
    await toggleLike(postId, isLiked);
  }, [user, toggleLike]);

  const handleAddComment = React.useCallback(async (postId: string) => {
    if (!commentText.trim() || !user) return;
    await addComment(postId, commentText);
    setCommentText('');
  }, [user, commentText, addComment]);

  const handleDeleteCommentLocal = React.useCallback(async (postId: string, commentId: string) => {
    if (!user) return;
    await deleteComment(commentId);
  }, [user, deleteComment]);

  const handleShare = React.useCallback(async (post: Post) => {
    const shareUrl = `${window.location.origin}/dashboard/feed?post=${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'GrowthPath Post',
          text: post.content,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    }
  }, []);

  const handleDeletePostLocal = React.useCallback(async (postId: string) => {
    await deletePost(postId);
    setShowOptions(null);
  }, [deletePost]);

  const startEditing = React.useCallback((post: PostWithExtras) => {
    setEditingPost(post);
    setEditContent(post.content);
    setShowOptions(null);
  }, []);

  const handleUpdatePostLocal = React.useCallback(async () => {
    if (!editingPost || !editContent.trim()) return;
    await updatePost(editingPost.id, editContent);
    setEditingPost(null);
  }, [editingPost, editContent, updatePost]);

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const isVideo = file.type.startsWith('video/');
    const maxSize = isVideo ? 10 * 1024 * 1024 : 2 * 1024 * 1024; // 10MB for video, 2MB for image
    
    if (file.size > maxSize) {
      return toast.error(isVideo ? 'Video max size 10MB' : 'Image max size 2MB');
    }

    setUploading(true);
    const path = `${user?.id}/posts/${Date.now()}-${file.name}`;
    const url = await uploadFile('growthpath', path, file);
    if (url) {
      setImageUrl(url);
      setMediaType(isVideo ? 'video' : 'image');
      toast.success(isVideo ? 'Video attached!' : 'Image attached!');
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;

    const loadingToast = toast.loading('Publishing post...');
    try {
      await createPost({
        user_id: user?.id || '',
        content,
        image_url: imageUrl,
        media_type: mediaType
      });
      toast.success('Post published!', { id: loadingToast });
      setContent('');
      setImageUrl(null);
      setMediaType('image');
    } catch (error: any) {
      toast.error('Failed to post: ' + error.message, { id: loadingToast });
    }
  };

  // Removed early loading return to allow stable heading rendering on mobile

  return (
    <div className="min-h-screen bg-bg text-slate-600 font-sans relative flex flex-col">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-10 px-0 sm:px-6 md:px-12 relative z-10 w-full">
        
        {/* Left Column: Profile Summary */}
        <div className="hidden lg:block lg:col-span-3 py-8 sticky top-0 h-fit">
          <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
            <div className="h-28 bg-slate-50 relative">
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-[24px] border-4 border-white bg-white overflow-hidden shadow-sm">
                {profile?.profile_photo_url ? (
                  <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <UserIcon size={40} />
                  </div>
                )}
              </div>
            </div>
            <div className="pt-16 pb-10 px-8 text-center">
              <h3 className="font-bold text-slate-900 text-xl tracking-tight">{profile?.full_name || profile?.username || 'Anonymous'}</h3>
              <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed font-medium uppercase tracking-widest">@{profile?.username}</p>
              <p className="text-sm text-slate-500 mt-4 line-clamp-3 leading-relaxed font-light">{profile?.about || 'No bio initialized.'}</p>
            </div>
          </div>
        </div>

        {/* Middle Column: Feed */}
        <div className="lg:col-span-6 py-0 md:py-8 w-full flex flex-col">
          {loading ? (
            <div className="space-y-3 px-4 sm:px-0">
              {[1, 2, 3].map(i => <PostSkeleton key={i} />)}
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-6">
              {/* Header and Create Post for Mobile */}
              <div className="px-4 sm:px-0">
                <header className="lg:hidden mb-3 md:mb-10">
                  <h1 className="text-[18px] md:text-4xl font-bold text-slate-900 mb-0.5 md:mb-3 tracking-tight">Network Feed</h1>
                  <p className="text-[12px] md:text-sm text-slate-500 font-medium">Share your progress and thoughts with the community.</p>
                </header>

                {/* Create Post Section (Visible only on mobile/tablet in the feed) */}
                <div className="mb-3 sm:mb-8 lg:hidden">
                  <div className="w-full bg-white border-y sm:border border-slate-200 sm:rounded-3xl p-3 sm:p-6 shadow-sm relative overflow-hidden group">
                    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 relative z-10">
                      <div className="flex gap-2 sm:gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                          {profile?.profile_photo_url ? (
                            <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <UserIcon size={20} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <textarea 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="What's on your mind?"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 outline-none text-slate-900 placeholder:text-slate-900 resize-none text-sm min-h-[60px] sm:min-h-[80px] focus:border-indigo-500/50 transition-all font-light"
                          />
                        </div>
                      </div>

                      <AnimatePresence>
                        {imageUrl && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-50 mt-2 shadow-sm"
                          >
                            {mediaType === 'video' ? (
                              <video src={imageUrl} className="w-full h-full object-cover" controls muted />
                            ) : (
                              <img src={imageUrl} alt="Upload preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            )}
                            <button 
                              type="button"
                              onClick={() => setImageUrl(null)}
                              className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-all backdrop-blur-sm"
                            >
                              <X size={14} />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer transition-all group/btn shadow-sm">
                            <ImageIcon size={14} className="sm:w-4 sm:h-4 text-indigo-600 group-hover/btn:scale-110 transition-transform" />
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Media</span>
                            <input type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaUpload} disabled={uploading} />
                          </label>
                          {uploading && <Loader2 size={16} className="animate-spin text-indigo-600" />}
                        </div>
                        
                        <button 
                          type="submit"
                          disabled={!content.trim() && !imageUrl}
                          className="px-3 py-1.5 sm:px-5 sm:py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center gap-1.5 sm:gap-2 disabled:opacity-50 text-[10px] uppercase tracking-widest"
                        >
                          <Send size={12} className="sm:w-3.5 sm:h-3.5" />
                          Publish
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6 py-2 sm:py-4 mb-4">
                  <div className="flex-1 h-px bg-slate-200"></div>
                  <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Feed <span className="text-slate-600">Chronicle</span></span>
                  <div className="flex-1 h-px bg-slate-200"></div>
                </div>
              </div>

              {/* Posts List */}
              {posts.length === 0 ? (
                <div className="text-center py-32 bg-white border border-dashed border-slate-200 rounded-[48px] mx-4 sm:mx-0">
                  <Sparkles size={48} className="mx-auto text-slate-200 mb-6" />
                  <h3 className="text-xl font-bold text-slate-400 mb-2 tracking-tight">Feed is empty</h3>
                  <p className="text-sm text-slate-500 font-medium">Be the first one to share an update in the network.</p>
                </div>
              ) : (
                <div className="px-4 sm:px-0 space-y-3 sm:space-y-6">
                  {posts.map((post) => (
                    <PostItem 
                      key={post.id}
                      post={post}
                      user={user}
                      profile={profile}
                      onLike={handleLike}
                      onShare={handleShare}
                      onDelete={handleDeletePostLocal}
                      onUpdate={handleUpdatePostLocal}
                      onComment={handleAddComment}
                      onDeleteComment={handleDeleteCommentLocal}
                      expandedComments={expandedComments}
                      setExpandedComments={setExpandedComments}
                      commentText={commentText}
                      setCommentText={setCommentText}
                      showOptions={showOptions}
                      setShowOptions={setShowOptions}
                      editingPost={editingPost}
                      startEditing={startEditing}
                      setEditingPost={setEditingPost}
                      editContent={editContent}
                      setEditContent={setEditContent}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Create Post, Growth Tips & Network (Desktop) */}
        <div className="hidden lg:block lg:col-span-3 py-8 sticky top-0 h-fit">
          <div className="space-y-6">
            {/* Create Post Section (Desktop Sidebar) */}
            <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm relative overflow-hidden group">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60 mb-6">Create Post</h4>
              <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                    {profile?.profile_photo_url ? (
                      <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <UserIcon size={20} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <textarea 
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="What's on your mind?"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none text-slate-900 placeholder:text-slate-900 resize-none text-sm min-h-[100px] focus:border-indigo-500/50 transition-all font-light"
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {imageUrl && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-50 mt-2 shadow-sm"
                    >
                      {mediaType === 'video' ? (
                        <video src={imageUrl} className="w-full h-full object-cover" controls muted />
                      ) : (
                        <img src={imageUrl} alt="Upload preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      )}
                      <button 
                        type="button"
                        onClick={() => setImageUrl(null)}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-all backdrop-blur-sm"
                      >
                        <X size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer transition-all group/btn shadow-sm">
                      <ImageIcon size={16} className="text-indigo-600 group-hover/btn:scale-110 transition-transform" />
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Media</span>
                      <input type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaUpload} disabled={uploading} />
                    </label>
                    {uploading && <Loader2 size={16} className="animate-spin text-indigo-600" />}
                  </div>
                  
                  <button 
                    type="submit"
                    disabled={!content.trim() && !imageUrl}
                    className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 text-[10px] uppercase tracking-widest"
                  >
                    <Send size={14} />
                    Publish
                  </button>
                </div>
              </form>
            </div>

            <div className="p-8 bg-white border border-slate-200 rounded-[32px] shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Growth Tip</h4>
                  <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider opacity-60">Daily Insight</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed italic opacity-80">
                "Consistency is key! Share your daily progress to build a strong professional network and attract opportunities."
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
