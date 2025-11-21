import React from 'react';
import { Chapter, Language } from '../types';

interface ChapterListProps {
  chapters: Chapter[];
  onSelectChapter: (id: string) => void;
  lang: Language;
}

const ChapterList: React.FC<ChapterListProps> = ({ chapters, onSelectChapter, lang }) => {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 p-6 max-w-7xl mx-auto">
      {chapters.map((chapter, index) => (
        <div
          key={chapter.id}
          onClick={() => !chapter.isLocked && onSelectChapter(chapter.id)}
          className={`
            relative p-6 rounded-3xl shadow-lg border-4 transition-all duration-300 cursor-pointer overflow-hidden
            ${chapter.isLocked 
              ? 'bg-gray-200 border-gray-300 opacity-75 cursor-not-allowed' 
              : 'bg-white border-primary hover:scale-105 hover:shadow-2xl hover:border-accent'
            }
            ${chapter.isCompleted ? 'border-green-400 bg-green-50' : ''}
          `}
        >
          {/* Completion Badge */}
          {chapter.isCompleted && (
            <div className="absolute top-0 right-0 bg-green-500 text-white px-3 py-1 rounded-bl-xl font-bold">
              ✓ {lang === 'en' ? 'Done' : '完成'}
            </div>
          )}
          
          {/* Lock Icon */}
          {chapter.isLocked && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50 backdrop-blur-[1px]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          )}

          <div className="flex flex-col h-full justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {lang === 'en' ? chapter.title.en : chapter.title.zh}
              </h3>
              <p className="text-sm text-gray-600">
                {lang === 'en' ? chapter.keyPoints.en : chapter.keyPoints.zh}
              </p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {lang === 'en' ? `Level ${index + 1}` : `第 ${index + 1} 关`}
              </span>
              {!chapter.isLocked && (
                <span className="text-primary font-bold group-hover:translate-x-1 transition-transform">
                  {lang === 'en' ? 'Start →' : '开始 →'}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChapterList;