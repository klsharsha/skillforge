# Topics Feature - Visual Guide & User Manual

## 🎓 Feature Overview

The enhanced Topics feature allows instructors to organize course content with multimedia materials that students can view without downloading.

---

## 👨‍🏫 **INSTRUCTOR GUIDE**

### Creating a Topic with Materials

#### Step 1: Navigate to Course Details
- Go to your course page
- Scroll to "📚 Course Topics" section

#### Step 2: Create New Topic
```
┌─────────────────────────────────────┐
│ Create Topic                        │
├─────────────────────────────────────┤
│ Title: [Enter topic name]           │
│                                     │
│ ➕ Add Materials                    │
│                                     │
│ [Create Topic] [Cancel]             │
└─────────────────────────────────────┘
```

#### Step 3: Add Materials (Optional)
Click "➕ Add Materials" to expand the form:

```
┌──────────────────────────────────────────┐
│ Add New Materials (Optional)              │
├──────────────────────────────────────────┤
│ 🔗 External Link:                        │
│ [https://example.com________________]    │
│                                          │
│ 🎥 Video File:                           │
│ [Choose file...] ✓ video.mp4             │
│                                          │
│ 📄 PDF Document:                         │
│ [Choose file...] ✓ notes.pdf             │
│                                          │
│ [Create Topic]                           │
└──────────────────────────────────────────┘
```

**Supported Formats:**
- **Video**: MP4, WebM, OGG
- **PDF**: Standard PDF files
- **Links**: Any valid URL

#### Step 4: Submit
Click "Create Topic" to save everything

---

### Editing Existing Topic

#### View Current Materials
When editing, you'll see all attached materials:

```
┌────────────────────────────────────┐
│ 📚 Current Materials:              │
├────────────────────────────────────┤
│ ┌──────────────┐  ┌──────────────┐│
│ │ 📄 lecture1  │  │ 🎥 tutorial  ││
│ │ PDF          │  │ VIDEO        ││
│ │              │  │              ││
│ │ [Remove]     │  │ [Remove]     ││
│ └──────────────┘  └──────────────┘│
│ ┌──────────────┐                  │
│ │ 🔗 ref-site  │                  │
│ │ LINK         │                  │
│ │              │                  │
│ │ [Remove]     │                  │
│ └──────────────┘                  │
└────────────────────────────────────┘
```

#### Add More Materials
- Click "➕ Add Materials"
- Upload/add new materials same as creation
- Click "Update Topic"

#### Remove Materials
- Click [Remove] button on any material
- Confirm deletion
- Material is removed immediately

---

### Topic Cards View

The course topics display as organized cards:

```
┌─────────────────────────────────────────┐
│ 📌 Introduction to Python    [✎] [✕]    │
├─────────────────────────────────────────┤
│ 📂 Materials:                           │
│ ┌────────────────────────────────────┐  │
│ │ 📄 Introduction to Python          │  │
│ │ PDF                                │  │
│ │ Click to expand and view           │  │
│ └────────────────────────────────────┘  │
│ ┌────────────────────────────────────┐  │
│ │ 🎥 Getting Started with Python     │  │
│ │ VIDEO                              │  │
│ │ Click to expand and watch          │  │
│ └────────────────────────────────────┘  │
│                                         │
│ 📝 Manage Quizzes                       │
│ [+ Add Quiz] [View Quizzes]             │
└─────────────────────────────────────────┘
```

---

## 👤 **STUDENT GUIDE**

### Viewing Topics and Materials

#### Browse Topics
Topics appear as cards organized by course:

```
┌──────────────────────────────────────┐
│ 📌 Topic Title          [View]        │
├──────────────────────────────────────┤
│ 📂 Materials:                        │
│                                      │
│ ┌────────────────────────────────┐  │
│ │ 📄 Material Name               │  │
│ │ PDF                            │  │
│ │                                │  │
│ │ Click to view ▼                │  │
│ └────────────────────────────────┘  │
│                                      │
│ ┌────────────────────────────────┐  │
│ │ 🎥 Video Title                 │  │
│ │ VIDEO                          │  │
│ │                                │  │
│ │ Click to view ▼                │  │
│ └────────────────────────────────┘  │
│                                      │
│ No materials added yet.              │
└──────────────────────────────────────┘
```

### Viewing PDFs

Click on any PDF material to expand:

```
┌──────────────────────────────────────┐
│ 📄 Course Notes                      │
│ PDF                        [Remove]  │
├──────────────────────────────────────┤
│                                      │
│ ┌──────────────────────────────────┐│
│ │                                  ││
│ │  [PDF rendered inline]           ││
│ │  - Fully interactive             ││
│ │  - Scroll through pages          ││
│ │  - No download needed            ││
│ │                                  ││
│ └──────────────────────────────────┘│
│                                      │
│ [Open in New Tab]                    │
└──────────────────────────────────────┘
```

**Features:**
- Inline PDF viewer with zoom controls
- Scroll through pages
- Open in new tab for full-screen view
- No download required

### Watching Videos

Click on any video material to expand:

```
┌──────────────────────────────────────┐
│ 🎥 Python Tutorial                   │
│ VIDEO                       [Remove]  │
├──────────────────────────────────────┤
│                                      │
│ ┌──────────────────────────────────┐│
│ │                                  ││
│ │  [Video Player]                  ││
│ │  |▶   00:45 ━━━━●───── 12:30    ││
│ │  🔊  ⛶                          ││
│ │                                  ││
│ │                                  ││
│ │                                  ││
│ └──────────────────────────────────┘│
│                                      │
│ [Open in New Tab]                    │
└──────────────────────────────────────┘
```

**Features:**
- Built-in HTML5 video player
- Play/pause controls
- Volume and fullscreen options
- Seek bar for navigation
- Watch at your own pace

### Opening External Links

Click on any external link material:

```
┌──────────────────────────────────────┐
│ 🔗 Python Official Documentation     │
│ LINK                        [Remove]  │
├──────────────────────────────────────┤
│                                      │
│ URL: https://docs.python.org         │
│                                      │
│ [Visit Link →]                       │
│                                      │
└──────────────────────────────────────┘
```

**Features:**
- Click "Visit Link" button
- Opens in new tab safely
- Keeps your course page open
- Easy to return to course

---

## 🎯 **KEY FEATURES SUMMARY**

| Feature | Instructor | Student |
|---------|-----------|---------|
| Create topics | ✅ | ❌ |
| Add PDFs | ✅ | ❌ |
| Add videos | ✅ | ❌ |
| Add links | ✅ | ❌ |
| View materials | ✅ | ✅ |
| Edit topics | ✅ | ❌ |
| Delete materials | ✅ | ❌ |
| Delete topics | ✅ | ❌ |

---

## 📊 **Supported Content Types**

### PDF Documents 📄
- Full-text searchable
- Inline viewer (no download)
- Full-screen option
- Works with all PDF features

### Videos 🎥
- MP4, WebM, OGG formats
- Built-in player controls
- Pause/resume capability
- Fullscreen mode

### External Links 🔗
- Any web URL
- Opens in new tab
- Safe browsing (rel="noopener noreferrer")
- Ideal for external resources

---

## ⚡ **Tips & Tricks**

### For Instructors:
1. **Organize Well**: Use clear, descriptive material titles
2. **Multiple Formats**: Mix videos, PDFs, and links for variety
3. **Edit Anytime**: You can modify topics after creation
4. **Clean Up**: Remove obsolete materials to keep content fresh
5. **Chunk Content**: Create multiple small topics rather than one large one

### For Students:
1. **Offline Study**: Download PDFs if needed for offline access
2. **Speed Control**: Use browser dev tools to adjust video speed
3. **Bookmarks**: Save external links for later reference
4. **Take Notes**: Open PDFs in new tab to take notes alongside
5. **Explore Resources**: Check external links for deeper learning

---

## ❓ **FAQs**

**Q: Can students download materials?**
A: PDFs and videos can be saved through browser "Save As" if needed, but they're designed for online viewing.

**Q: What's the file size limit?**
A: Check with your system administrator for upload limits.

**Q: Can I edit materials after adding them?**
A: You can remove and re-add with updated content.

**Q: Do students get notified when I add materials?**
A: Not automatically. Encourage students to regularly check course topics.

**Q: Can I reorder materials?**
A: Currently in display order. Consider renaming for organization.

**Q: What if a video doesn't play?**
A: Ensure it's in a supported format (MP4, WebM, OGG).

---

## 🔧 **Troubleshooting**

### PDF Won't Display
- Check file isn't corrupted
- Try opening in new tab
- Verify it's a valid PDF

### Video Won't Play
- Confirm format is MP4, WebM, or OGG
- Check file isn't too large
- Try different browser

### Link Opens in Same Tab
- Use Ctrl+Click to open in new tab
- Button should open in new tab automatically

---

**Last Updated**: January 10, 2026
**Version**: 1.0
