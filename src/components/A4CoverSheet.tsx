import React from 'react';
import { CoverData, formatAcademicDate } from '../types/cover';
import { BaustEmblem } from './BaustEmblem';

interface A4CoverSheetProps {
  data: CoverData;
}

const TIMES_FONT = '"Times New Roman", "Source Serif 4", Times, Georgia, serif';

export const A4CoverSheet: React.FC<A4CoverSheetProps> = ({ data }) => {
  const isAssignment = data.documentType.trim().toUpperCase() === 'ASSIGNMENT';
  const numberLabel = isAssignment ? 'Assignment No:' : 'Report No:';
  const titleLabel = isAssignment ? 'Assignment Title:' : 'Report Title:';
  const formattedDate = data.submissionDate ? formatAcademicDate(data.submissionDate) : '';

  return (
    <div
      id="a4-cover-sheet"
      className="relative w-[210mm] h-[297mm] bg-white text-black overflow-hidden select-text flex flex-col"
      style={{
        backgroundColor: '#FFFFFF',
        color: '#000000',
        fontFamily: TIMES_FONT,
        padding: '22mm 20mm 22mm 22mm',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. HEADER SECTION */}
      <header className="flex flex-col items-center text-center">
        <h1 className="text-[16.5px] font-bold leading-[1.35] text-black">
          Bangladesh Army University of Science and Technology (BAUST), Saidpur
        </h1>

        <p className="text-[16px] font-normal leading-[1.35] text-black mt-0.5">
          {data.department.trim() || 'Department of Computer Science and Engineering (CSE)'}
        </p>

        {/* Official BAUST Logo */}
        <div className="mt-7 mb-5">
          <BaustEmblem theme={data.coverTheme} customLogoUrl={data.customLogoUrl} />
        </div>

        {/* Underlined Document Type Heading (e.g. LAB REPORT) */}
        <div className="mt-1">
          <h2 className="font-academic-sans text-[17.5px] font-bold uppercase tracking-wide text-black underline underline-offset-4 decoration-[1.8px]">
            {data.documentType.trim() || 'LAB REPORT'}
          </h2>
        </div>
      </header>

      {/* 2. CORE COURSE & REPORT DETAILS */}
      <section className="mt-8 pl-6 pr-2 space-y-4 text-[16px] leading-[1.45] text-black">
        <div>
          <span className="font-bold">Course Code:</span>{' '}
          <span className="font-normal">{data.courseCode.trim()}</span>
        </div>

        <div>
          <span className="font-bold">Course Title:</span>{' '}
          <span className="font-normal">{data.courseTitle.trim()}</span>
        </div>

        <div>
          <span className="font-bold">{numberLabel}</span>{' '}
          <span className="font-normal">{data.reportNo.trim()}</span>
        </div>

        <div>
          <span className="font-bold">{titleLabel}</span>{' '}
          <span className="font-normal">{data.reportTitle.trim()}</span>
        </div>
      </section>

      {/* 3. COMMENT BOX SECTION */}
      {data.showRemarksBox && (
        <section className="mt-10 pl-6 pr-2">
          <div className="text-[16px] font-bold text-black mb-1">Comment:</div>
          <div
            className="w-full bg-white border border-black p-3 min-h-[142px] text-[14.5px] leading-relaxed text-black"
            style={{ borderColor: '#000000' }}
          >
            {data.remarks.trim() ? (
              <p className="whitespace-pre-wrap">{data.remarks}</p>
            ) : null}
          </div>
        </section>
      )}

      {/* 4. BOTTOM SUBMISSION TABLE (Exact Two-Column Bordered Box) */}
      <footer className="mt-auto mb-4 pl-0 pr-0">
        <div
          className="grid grid-cols-2 border border-black bg-white text-[15.5px] leading-[1.4] text-black"
          style={{ borderColor: '#000000' }}
        >
          {/* Left Column: Submitted By */}
          <div
            className="border-r border-black px-3.5 pt-2.5 pb-6 flex flex-col justify-between min-h-[225px]"
            style={{ borderColor: '#000000' }}
          >
            {data.submissionMode === 'group' ? (
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold">Submitted By:</span>
                  {data.groupName.trim() && (
                    <span className="font-bold text-[14px]">({data.groupName.trim()})</span>
                  )}
                </div>

                <div
                  className={`space-y-1.5 ${
                    data.groupMembers.length >= 5
                      ? 'text-[12.5px] leading-snug'
                      : data.groupMembers.length >= 4
                        ? 'text-[13.5px] leading-snug'
                        : 'text-[14.5px] leading-snug'
                  }`}
                >
                  {data.groupMembers.map((member, index) => (
                    <div key={member.id} className="font-bold">
                      <span>{index + 1}. </span>
                      <span>{member.name.trim() || '____________________'}</span>
                      {member.studentId.trim() ? (
                        <span className="font-normal"> (ID: {member.studentId.trim()})</span>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="font-bold pt-1 text-[14.5px]">
                  Level: <span className="font-bold">{data.level.trim()}</span> Term:{' '}
                  <span className="font-bold">{data.term.trim()}</span>
                  {data.section.trim() ? ` (${data.section.trim()})` : ''}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="font-bold">Submitted By:</div>

                <div className="font-bold">
                  Name:{' '}
                  <span className="font-bold">{data.studentName.trim()}</span>
                </div>

                <div className="font-bold">
                  ID: <span className="font-bold">{data.studentId.trim()}</span>
                </div>

                <div className="font-bold">
                  Level:{' '}
                  <span className="font-bold">{data.level.trim()}</span> Term:{' '}
                  <span className="font-bold">{data.term.trim()}</span>
                  {data.section.trim() ? ` (${data.section.trim()})` : ''}
                </div>
              </div>
            )}

            <div className="pt-5 font-bold">
              <span>Submission Date: </span>
              {formattedDate ? (
                <span className="inline-block border-b border-black min-w-[120px] pb-0.5 font-normal">
                  {formattedDate}
                </span>
              ) : (
                <span className="inline-block border-b border-black w-[130px] align-baseline" />
              )}
            </div>
          </div>

          {/* Right Column: Submitted To */}
          <div className="px-3.5 pt-2.5 pb-6 flex flex-col justify-between min-h-[225px]">
            <div className="space-y-1">
              <div className="font-bold">Submitted To:</div>
              <div className="font-bold">
                Teacher&rsquo;s Name:{' '}
                <span className="font-normal">{data.teacherName.trim()}</span>
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="font-bold">
                Designation:{' '}
                <span className="font-normal">{data.teacherDesignation.trim()}</span>
              </div>

              <div className="font-bold flex items-end gap-1.5">
                <span className="shrink-0">Signature &amp; Date:</span>
                <span className="inline-block border-b border-black flex-1 max-w-[130px] mb-[2px]" />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
