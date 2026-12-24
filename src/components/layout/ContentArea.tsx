import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { AmbientBackdrop } from './AmbientBackdrop';
import { StageScaler } from './StageScaler';
import { Mascot3D } from '../mascot/Mascot3D';
import { Page1 } from '../topics/Page1';
import { Page2 } from '../topics/Page2';
import { Page3 } from '../topics/Page3';
import { Page4 } from '../topics/Page4';
import { Page5 } from '../topics/Page5';
import { Page6 } from '../topics/Page6';
import { Page7 } from '../topics/Page7';
import { Page8 } from '../topics/Page8';
import { Page9 } from '../topics/Page9';
import { Page10 } from '../topics/Page10';
import { Page11 } from '../topics/Page11';
import { Page12 } from '../topics/Page12';
import { Page13 } from '../topics/Page13';
import { Page14 } from '../topics/Page14';
import { Page15 } from '../topics/Page15';

export const ContentArea: React.FC = () => {
  const { currentTopicId, contentZoom, isChapterCompleted } = useAppContext();

  const pageNum = Number(currentTopicId.replace('page-', '')) || 1;

  const renderTopic = () => {
    switch (currentTopicId) {
      case 'page-2':
        return <Page2 />;
      case 'page-3':
        return <Page3 />;
      case 'page-4':
        return <Page4 />;
      case 'page-5':
        return <Page5 />;
      case 'page-6':
        return <Page6 />;
      case 'page-7':
        return <Page7 />;
      case 'page-8':
        return <Page8 />;
      case 'page-9':
        return <Page9 />;
      case 'page-10':
        return <Page10 />;
      case 'page-11':
        return <Page11 />;
      case 'page-12':
        return <Page12 />;
      case 'page-13':
        return <Page13 />;
      case 'page-14':
        return <Page14 />;
      case 'page-15':
        return <Page15 />;
      case 'page-1':
      default:
        return <Page1 />;
    }
  };

  return (
    <div className="flex-1 relative overflow-hidden flex flex-col bg-[#f5f6f8]">
      <AmbientBackdrop pageNum={pageNum} />
      <AnimatePresence mode="wait">
        <motion.div
          key={isChapterCompleted ? 'chapter-completed' : currentTopicId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative z-10 w-full h-full flex flex-col overflow-hidden"
        >
          <StageScaler zoomMultiplier={contentZoom}>
            {isChapterCompleted ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-6 select-none">
                <Mascot3D mood="dance" width={260} height={280} />
                <h1 className="text-6xl font-bold text-slate-900 tracking-tight text-center">
                  Chapter Completed!
                </h1>
              </div>
            ) : (
              renderTopic()
            )}
          </StageScaler>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
