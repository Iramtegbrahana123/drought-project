from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

out = r'C:\Users\HP\drought-project\Internship_Training_Report_Drought_Stress.docx'
doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(0.75)
sec.bottom_margin = Inches(0.75)
sec.left_margin = Inches(1)
sec.right_margin = Inches(1)

styles = doc.styles
styles['Normal'].font.name = 'Times New Roman'
styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
styles['Normal'].font.size = Pt(12)
for sname, size, bold in [('Title', 18, True), ('Heading 1', 16, True), ('Heading 2', 14, True), ('Heading 3', 12, True)]:
    st = styles[sname]
    st.font.name = 'Times New Roman'
    st._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
    st.font.size = Pt(size)
    st.font.bold = bold

def set_spacing(p, before=0, after=6, line=1.5):
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = line

def add_page_number(paragraph):
    run = paragraph.add_run()
    fld1 = OxmlElement('w:fldChar')
    fld1.set(qn('w:fldCharType'), 'begin')
    instr = OxmlElement('w:instrText')
    instr.set(qn('xml:space'), 'preserve')
    instr.text = 'PAGE'
    fld2 = OxmlElement('w:fldChar')
    fld2.set(qn('w:fldCharType'), 'end')
    run._r.append(fld1)
    run._r.append(instr)
    run._r.append(fld2)

header = sec.header
hp = header.paragraphs[0]
hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
hr = hp.add_run('Machine Learning')
hr.font.name = 'Times New Roman'
hr.font.size = Pt(10)
hr.italic = True

footer = sec.footer
fp = footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.LEFT
fr = fp.add_run('Department of BCA, KLE Technological University, Hubballi')
fr.font.name = 'Times New Roman'
fr.font.size = Pt(9)
fp2 = footer.add_paragraph()
fp2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
add_page_number(fp2)

def para(text='', align=None, bold=False, italic=False, size=12, after=6):
    p = doc.add_paragraph()
    if align:
        p.alignment = align
    set_spacing(p, after=after)
    r = p.add_run(text)
    r.font.name = 'Times New Roman'
    r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    return p

def heading(text, level=1):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if level == 1 else WD_ALIGN_PARAGRAPH.LEFT
    set_spacing(p, before=12 if level == 1 else 8, after=8)
    r = p.add_run(text)
    r.font.name = 'Times New Roman'
    r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
    r.font.size = Pt(16 if level == 1 else 14)
    r.bold = True
    return p

def bullets(items):
    for it in items:
        p = doc.add_paragraph()
        set_spacing(p, after=3)
        p.paragraph_format.left_indent = Inches(0.25)
        p.paragraph_format.first_line_indent = Inches(-0.15)
        r = p.add_run('- ' + it)
        r.font.name = 'Times New Roman'
        r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
        r.font.size = Pt(12)

def caption(text):
    p = para(text, align=WD_ALIGN_PARAGRAPH.CENTER, size=10, after=10)
    p.runs[0].italic = True

def table(rows, caption_text=None):
    t = doc.add_table(rows=1, cols=len(rows[0]))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.style = 'Table Grid'
    for i, txt in enumerate(rows[0]):
        t.rows[0].cells[i].text = txt
        t.rows[0].cells[i].paragraphs[0].runs[0].bold = True
    for row in rows[1:]:
        cells = t.add_row().cells
        for i, txt in enumerate(row):
            cells[i].text = txt
    for row in t.rows:
        for cell in row.cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for p in cell.paragraphs:
                set_spacing(p, after=0, line=1.15)
                for r in p.runs:
                    r.font.name = 'Times New Roman'
                    r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
                    r.font.size = Pt(12)
    if caption_text:
        caption(caption_text)
    return t

# Title page
para('INTERNSHIP TRAINING REPORT', WD_ALIGN_PARAGRAPH.CENTER, True, False, 18, 8)
para('on', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 6)
para('Monitoring Drought Stress in Crop Lands Using Multispectral Time Series', WD_ALIGN_PARAGRAPH.CENTER, True, False, 16, 14)
para('Submitted in partial fulfillment of the requirements for the award of degree', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 6)
para('BACHELOR OF COMPUTER APPLICATIONS', WD_ALIGN_PARAGRAPH.CENTER, True, False, 14, 6)
para('of', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 6)
para('KLE TECHNOLOGICAL UNIVERSITY', WD_ALIGN_PARAGRAPH.CENTER, True, False, 14, 18)
para('Submitted by', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 6)
for name in ['Ms. Sayeda Iram Tegbrahana (SRN: 01FE22BCA111)', 'Ms. Sanjana Wadeyar (SRN: 01FE22BCA110)', 'Ms. Priyanka Dhotar (SRN: 01FE22BCA133)']:
    para(name, WD_ALIGN_PARAGRAPH.CENTER, True, False, 12, 3)
para('Under the guidance of', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 10)
para('Ms. Megha Hooli', WD_ALIGN_PARAGRAPH.CENTER, True, False, 12, 3)
para('Assistant Professor, Department of Computer Applications', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 16)
para('Organization: Haegl Technologies Pvt. Ltd.', WD_ALIGN_PARAGRAPH.CENTER, True, False, 12, 16)
para('DEPARTMENT OF COMPUTER APPLICATIONS', WD_ALIGN_PARAGRAPH.CENTER, True, False, 13, 3)
para('KLE TECHNOLOGICAL UNIVERSITY', WD_ALIGN_PARAGRAPH.CENTER, True, False, 13, 3)
para('Vidyanagar, Hubballi - 580031, Karnataka', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 3)
para('May 2026', WD_ALIGN_PARAGRAPH.CENTER, False, False, 12, 3)
doc.add_page_break()

heading('CERTIFICATE')
for text in [
    'This is to certify that the internship training report entitled "Monitoring Drought Stress in Crop Lands Using Multispectral Time Series" has been prepared as part of the Bachelor of Computer Applications curriculum of KLE Technological University, Hubballi.',
    'The training work was carried out at Haegl Technologies Pvt. Ltd. under the guidance and supervision of the assigned faculty guide. The report presents the learning outcomes, technical exposure, tasks undertaken, challenges faced, and skills acquired during the internship training.',
    'This report is submitted in partial fulfillment of the requirements for the award of the degree of Bachelor of Computer Applications.'
]:
    para(text, after=8)
para('Internal Guide: ____________________        Head of Department: ____________________', after=12)
para('Date: ____________________        Place: Hubballi', after=6)
doc.add_page_break()

heading('ACKNOWLEDGEMENT')
for text in [
    'The successful completion of the internship training report would not have been possible without the blessings of the Almighty and the support, guidance, and encouragement received from several individuals.',
    'Deep gratitude is expressed to Ms. Megha Hooli, Internal Guide, for her valuable guidance, support, and assistance throughout the internship training and report preparation.',
    'Sincere gratitude is also expressed to Dr. P. R. Patil, Professor and Head of the Department, for his encouragement and valuable suggestions during the completion of the training work.',
    'Gratitude is extended to Haegl Technologies Pvt. Ltd. for providing the opportunity to gain practical exposure to machine learning-based application development and industry-oriented workflows.',
    'The support and cooperation provided by all teaching and non-teaching staff members of the Department of Computer Applications is sincerely acknowledged.',
    'Finally, heartfelt thanks are expressed to the parents, friends, and all well-wishers for their constant encouragement, support, and motivation throughout the completion of this internship training report.'
]:
    para(text, after=8)
doc.add_page_break()

heading('TABLE OF CONTENTS')
table([
    ['Chapter No.', 'Contents', 'Page No.'],
    ['1', 'Introduction', '1'],
    ['2', 'Company Profile', '3'],
    ['3', 'Objectives of the Internship Training', '5'],
    ['4', 'Overview of Machine Learning', '7'],
    ['5', 'Tasks and Projects Undertaken', '11'],
    ['6', 'Skills Acquired', '15'],
    ['7', 'Challenges Faced', '17'],
    ['8', 'Conclusion', '19'],
    ['9', 'Appendix', '20'],
], 'Table 1: Table of Contents')
doc.add_page_break()

heading('Chapter 1')
heading('INTRODUCTION')
for text in [
    'The internship training was undertaken as an important part of the Bachelor of Computer Applications curriculum. It provided an opportunity to understand real-world software development practices and apply academic knowledge to a practical technology-based project.',
    'During the internship training, work was carried out on a project titled "Monitoring Drought Stress in Crop Lands Using Multispectral Time Series." The project focused on the development of a machine-learning-enabled web application for drought stress monitoring in crop lands using RGB images and multispectral TIFF files.',
    'The training was associated with Haegl Technologies Pvt. Ltd. and was completed as per the academic requirements prescribed by the Department of Computer Applications. The major technologies explored during the training included Python, FastAPI, PyTorch, ResNet18, image processing libraries, Next.js, MongoDB, and dashboard-based visualization tools.',
    'The purpose of this report is to present the internship experience, technical learning, assigned tasks, project implementation activities, skills acquired, challenges faced, and the overall professional growth achieved during the training period.'
]:
    para(text, after=8)
heading('1.1 Purpose of the Internship', 2)
bullets(['To gain practical exposure to machine learning-based application development.', 'To understand how software systems are planned, developed, tested, and documented in an industry-oriented environment.', 'To apply image processing and deep learning concepts to an agriculture-related problem.', 'To improve technical, analytical, and documentation skills through guided project work.'])
doc.add_page_break()

heading('Chapter 2')
heading('COMPANY PROFILE')
heading('2.1 About the Organization', 2)
for text in [
    'Haegl Technologies Pvt. Ltd. is a technology-oriented organization that provides exposure to software development, modern web technologies, and project-based technical training. The organization supports practical learning by encouraging students to work on real-time problem statements and develop application-oriented solutions.',
    'The organization emphasizes hands-on learning, structured development practices, teamwork, and the use of modern tools and frameworks. During the internship training, guidance was provided for understanding the software development workflow, requirement analysis, implementation, testing, and documentation activities.',
    'The assigned work was related to the machine learning and web application development domain. The project required the integration of frontend design, backend APIs, machine learning inference, image preprocessing, and result visualization.'
]:
    para(text, after=8)
heading('2.2 Organization Details', 2)
table([
    ['Particulars', 'Details'],
    ['Organization Name', 'Haegl Technologies Pvt. Ltd.'],
    ['Domain', 'Software Development, Machine Learning, and Web Technologies'],
    ['Assigned Area', 'Machine Learning-Based Web Application Development'],
    ['Project Domain', 'Agriculture Technology and Drought Stress Monitoring'],
    ['Tools and Technologies', 'Python, FastAPI, PyTorch, Next.js, MongoDB, Git, Postman'],
], 'Table 2.1: Organization Details')
doc.add_page_break()

heading('Chapter 3')
heading('OBJECTIVES OF THE INTERNSHIP TRAINING')
para('The internship training was planned to provide practical exposure to machine learning, web application development, API integration, testing, and documentation. The following objectives were considered during the training:', after=8)
bullets(['To understand real-world software development workflow and project planning.', 'To gain hands-on experience in machine learning-based application development.', 'To understand image preprocessing and classification techniques used for crop stress analysis.', 'To learn the use of Python, FastAPI, PyTorch, ResNet18, and frontend technologies.', 'To develop the ability to work with RGB and multispectral image inputs.', 'To understand backend API development and frontend-backend integration.', 'To learn testing practices for authentication, file upload, analysis, dashboard, and report generation modules.', 'To improve teamwork, problem-solving, communication, and technical documentation skills.'])
heading('3.1 Expected Learning Outcomes', 2)
para('After completion of the training, practical understanding of machine learning workflows, model inference, API handling, dashboard visualization, and project documentation was expected. The internship also aimed to improve confidence in applying classroom concepts to real-world software solutions.', after=8)
doc.add_page_break()

heading('Chapter 4')
heading('OVERVIEW OF MACHINE LEARNING')
for text in [
    'Machine Learning is a branch of Artificial Intelligence that enables computer systems to learn patterns from data and make predictions or decisions without being explicitly programmed for every condition. In agriculture, machine learning can be used to identify crop diseases, estimate yield, classify vegetation health, and detect drought stress conditions.',
    'In this internship project, machine learning was applied for image-based drought stress monitoring. The system accepts RGB or multispectral image inputs and processes them through a trained model to generate drought-related results such as stress category, confidence score, vegetation signal trends, and recommendations.'
]:
    para(text, after=8)
heading('4.1 Types of Machine Learning', 2)
bullets(['Supervised Learning: The model is trained using labelled data and learns to classify or predict outputs based on input features.', 'Unsupervised Learning: The model identifies patterns or groups in data without predefined labels.', 'Reinforcement Learning: The model learns by interacting with an environment and receiving feedback through rewards or penalties.'])
heading('4.2 Image Classification', 2)
para('Image classification is a machine learning task in which an input image is assigned to one or more predefined categories. In the present project, image classification was used to identify drought stress levels from uploaded crop images. Deep learning models are suitable for image classification because they can automatically learn visual patterns such as texture, colour variation, vegetation condition, and stress-related features.', after=8)
heading('4.3 ResNet18 and PyTorch', 2)
para('ResNet18 is a convolutional neural network architecture commonly used for image classification tasks. It uses residual connections that help improve training and reduce the problem of vanishing gradients. PyTorch was used as the machine learning framework because it supports model development, loading, inference, and integration with Python-based backend systems.', after=8)
heading('4.4 RGB and Multispectral Images', 2)
para('RGB images contain red, green, and blue colour channels and are useful for general visual analysis. Multispectral images contain additional spectral bands and can provide more information about vegetation health. Multispectral data is especially useful in agriculture because vegetation stress may be detected using reflectance patterns that are not visible in normal RGB images.', after=8)
heading('4.5 NDVI and Drought Stress Monitoring', 2)
para('The Normalized Difference Vegetation Index, commonly known as NDVI, is used to estimate vegetation health by comparing near-infrared and red reflectance values. Healthy vegetation usually shows higher NDVI values, while stressed vegetation shows lower values. In the project, NDVI-like trends and drought stress indicators were used to support interpretation of crop-land conditions.', after=8)
doc.add_page_break()

heading('Chapter 5')
heading('TASKS AND PROJECTS UNDERTAKEN')
heading('5.1 Project Title', 2)
para('Monitoring Drought Stress in Crop Lands Using Multispectral Time Series', bold=True, after=8)
heading('5.2 Project Description', 2)
for text in [
    'The project involved the development of a machine-learning-enabled web application for drought stress monitoring in crop lands. The application allows users to register, log in, upload RGB or multispectral image files, perform drought-related analysis, view results on a dashboard, and download a visual report.',
    'The system was designed to make drought stress analysis more accessible and understandable for farmers, students, researchers, and agricultural stakeholders. The project combines image processing, deep learning inference, backend API development, frontend interface design, and graphical result visualization.'
]:
    para(text, after=8)
heading('5.3 Major Tasks Undertaken', 2)
bullets(['Requirement analysis of the drought stress monitoring system was performed.', 'RGB and multispectral image input requirements were studied.', 'Dataset preparation and image preprocessing steps were explored.', 'A ResNet18-based PyTorch model workflow was studied and integrated for inference.', 'FastAPI backend endpoints were used for authentication, file upload, and analysis processing.', 'Frontend pages were developed and tested for registration, login, upload, dashboard, and visualization.', 'MongoDB-based data handling and user session-related functionality were studied.', 'Validation was performed for supported, unsupported, low-quality, corrupted, and empty files.', 'Dashboard cards, charts, stress levels, recommendations, and report generation were tested.', 'Project documentation and report writing were completed according to academic guidelines.'])
heading('5.4 Tools and Technologies Used', 2)
table([
    ['Technology / Tool', 'Purpose'],
    ['Python', 'Backend logic, preprocessing, and machine learning support'],
    ['FastAPI', 'API development and request handling'],
    ['PyTorch', 'Deep learning model inference'],
    ['ResNet18', 'Image classification model architecture'],
    ['Next.js / React', 'Frontend interface development'],
    ['MongoDB', 'User and analysis data storage'],
    ['Postman', 'API testing'],
    ['Git / GitHub', 'Version control and code management'],
    ['VS Code', 'Code editing and project development'],
], 'Table 5.1: Tools and Technologies Used')
doc.add_page_break()

heading('Chapter 6')
heading('SKILLS ACQUIRED')
heading('6.1 Technical Skills', 2)
bullets(['Understanding of machine learning workflow including preprocessing, model loading, inference, and result interpretation.', 'Practical knowledge of Python libraries used for image processing and numerical operations.', 'Exposure to PyTorch and ResNet18-based image classification.', 'Understanding of FastAPI-based backend development and REST API handling.', 'Frontend development exposure using Next.js, React, and TypeScript.', 'Understanding of MongoDB-based storage and user-related data handling.', 'Testing of authentication, upload, analysis, dashboard, visualization, and report generation modules.'])
heading('6.2 Tools and Software Skills', 2)
bullets(['VS Code was used for code editing and project development.', 'Postman was used for API checking and backend testing.', 'Git and GitHub were used for version control and project management.', 'MongoDB was used for database-related operations.', 'Browser developer tools were used for frontend checking and debugging.'])
heading('6.3 Soft Skills', 2)
bullets(['Teamwork and coordination were improved through project-based development activities.', 'Problem-solving skills were improved through debugging and module-wise testing.', 'Time management was developed by completing project tasks within the academic schedule.', 'Technical communication and documentation skills were improved through report preparation.'])
doc.add_page_break()

heading('Chapter 7')
heading('CHALLENGES FACED')
para('During the internship training, several technical and learning-related challenges were faced. These challenges helped in improving practical understanding and problem-solving ability.', after=8)
heading('7.1 Technical Challenges', 2)
bullets(['Handling different image formats such as RGB images and multispectral TIFF files required proper validation and preprocessing.', 'Understanding drought stress indicators and NDVI-related concepts required study of agriculture-based image analysis.', 'Integrating machine learning model output with the backend API required structured response handling.', 'Connecting frontend pages with backend APIs required careful testing of request and response flow.', 'Displaying technical results in a simple dashboard format required proper organization of cards, charts, and recommendations.', 'Handling unsupported, corrupted, empty, and low-quality files required additional validation and error handling.'])
heading('7.2 Resolution of Challenges', 2)
para('The challenges were resolved through module-wise development, repeated testing, debugging, documentation study, and guidance from the assigned mentors. File validation, API response checking, model inference handling, and dashboard verification were performed to improve system reliability and usability.', after=8)
doc.add_page_break()

heading('Chapter 8')
heading('CONCLUSION')
for text in [
    'The internship training provided valuable practical exposure to machine learning-based web application development. The training helped in understanding the complete workflow of a software project, including requirement analysis, design, implementation, testing, and documentation.',
    'The project titled "Monitoring Drought Stress in Crop Lands Using Multispectral Time Series" helped in applying machine learning concepts to an agriculture-related problem. The system demonstrated how RGB and multispectral image inputs can be processed to generate drought stress-related insights through a user-friendly web platform.',
    'Through this internship training, technical skills in Python, FastAPI, PyTorch, image processing, Next.js, MongoDB, and testing were strengthened. In addition, teamwork, communication, time management, and documentation skills were improved. The internship experience has supported academic learning and provided useful preparation for future career opportunities in software development, machine learning, and agricultural technology.'
]:
    para(text, after=8)
doc.add_page_break()

heading('Chapter 9')
heading('APPENDIX')
heading('Appendix A: Internship Certificate', 2)
para('The internship certificate issued by the organization may be attached in this section.', after=8)
heading('Appendix B: Project Screenshots', 2)
bullets(['Home page of the drought stress monitoring system.', 'Registration and login pages.', 'Image upload page for RGB and multispectral inputs.', 'Dashboard showing stress level, confidence, and recommendations.', 'Visualization page showing NDVI-like trends and graphs.', 'Generated visual report output.'])
heading('Appendix C: GitHub Repository Link', 2)
para('GitHub repository link may be added here if it is available.', after=8)
heading('Appendix D: Additional Code or Dataset Details', 2)
para('Important code snippets, dataset details, sample inputs, and additional output screenshots may be added in this section if required by the guide.', after=8)

doc.save(out)
print(out)
