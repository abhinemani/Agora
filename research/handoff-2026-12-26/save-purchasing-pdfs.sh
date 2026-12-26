#!/bin/bash
# Saves official government purchasing-rule PDFs into Downloads/Purchasing rules, one folder per state.
# Run it in Terminal:  bash ~/Downloads/save-purchasing-pdfs.sh
# Safe to run again: it skips files you already have. It only downloads; it changes nothing else.
BASE="${1:-$HOME/Downloads}"
OUT="$BASE/Purchasing rules"
LOG="$OUT/results.csv"
mkdir -p "$OUT" || exit 1
echo "status,state,file,link" > "$LOG"
ok=0; had=0; bad=0
while IFS=$'\t' read -r state name url; do
  [ -z "$url" ] && continue
  dir="$OUT/$state"; mkdir -p "$dir"
  if [ -s "$dir/$name" ] || [ -s "$BASE/$name" ]; then
    had=$((had+1)); echo "already had,\"$state\",\"$name\",\"$url\"" >> "$LOG"; continue
  fi
  tmp="$dir/.partial"
  if curl -fsSL --connect-timeout 20 --max-time 300 -o "$tmp" "$url" </dev/null 2>/dev/null && [ "$(head -c 5 "$tmp")" = "%PDF-" ]; then
    mv "$tmp" "$dir/$name"; ok=$((ok+1)); echo "Saved: $name"
    echo "saved,\"$state\",\"$name\",\"$url\"" >> "$LOG"
  else
    rm -f "$tmp"; bad=$((bad+1)); echo "Could not save: $name"
    echo "failed,\"$state\",\"$name\",\"$url\"" >> "$LOG"
  fi
  sleep 1
done <<'END_OF_LIST'
Federal	Federal - 2 CFR 200 - Procurement standards 200.317 to 200.327 - 2026.pdf	https://www.govinfo.gov/content/pkg/CFR-2026-title2-vol01/pdf/CFR-2026-title2-vol01-part200-subpartD-subjectgroup-id370.pdf
Federal	Federal - 2 CFR 200 - Uniform Guidance full Part 200 - 2026.pdf	https://www.govinfo.gov/content/pkg/CFR-2026-title2-vol01/pdf/CFR-2026-title2-vol01-part200.pdf
Federal	Federal - 23 CFR 172 - Engineering and design services procurement - 2025.pdf	https://www.govinfo.gov/content/pkg/CFR-2025-title23-vol1/pdf/CFR-2025-title23-vol1-part172.pdf
Federal	Federal - 23 CFR 635 Subpart A - Highway construction contract procedures - 2025.pdf	https://www.govinfo.gov/content/pkg/CFR-2025-title23-vol1/pdf/CFR-2025-title23-vol1-part635-subpartA.pdf
Federal	Federal - FEMA - Contract Provisions Guide - 2024.pdf	https://www.fema.gov/sites/default/files/documents/fema_gpd_contract-provisions-guide_fy24.pdf
Federal	Federal - FEMA - Information Bulletin 552 purchasing threshold increases - 2025.pdf	https://www.fema.gov/sites/default/files/documents/fema_gpd_ib_552_purchasing_threshold_increases.pdf
Federal	Federal - FEMA - PDAT Field Manual - 2021.pdf	https://www.fema.gov/sites/default/files/documents/fema_PDAT-field-manual_102021.pdf
Federal	Federal - FEMA - Procurement Under Grants Policy Guide - 2026.pdf	https://www.fema.gov/sites/default/files/documents/fema_gpd_procurement-under-grants-policy-guide_fiscal-year-2026.pdf
Federal	Federal - Federal Highway Administration - Contract Administration Core Curriculum Manual - 2014.pdf	https://www.fhwa.dot.gov/programadmin/contracts/cacc.pdf
Federal	Federal - Federal Register - Acquisition threshold inflation adjustment final rule August 27 2025.pdf	https://www.govinfo.gov/content/pkg/FR-2025-08-27/pdf/2025-16412.pdf
Federal	Federal - Federal Transit Administration - Best Practices Procurement and Lessons Learned Manual - 2026.pdf	https://www.transit.dot.gov/sites/fta.dot.gov/files/2026-07/fta-best-practices-procurement-and-lessons-learned-manual-2026.pdf
Federal	Federal - Federal Transit Administration - Circular 4220.1G third party contracting guidance - 2025.pdf	https://www.transit.dot.gov/sites/fta.dot.gov/files/2025-01/Third-Party-Contracting-Guidance-%28Circular-4220.1G%29.pdf
Federal	Federal - HUD - Notice PIH 2026-08 procurement thresholds for tribal grantees.pdf	https://www.hud.gov/sites/default/files/hudclips/documents/PIH-2026-08.pdf
Federal	Federal - HUD - Procurement Handbook for Public Housing Agencies 7460.8 Rev 3 - 2026.pdf	https://www.hud.gov/sites/default/files/documents/PHA-Procurement-Handbook.pdf
Federal	Federal - Office of Management and Budget - 2024 Uniform Guidance revision Federal Register.pdf	https://govinfo.gov/content/pkg/FR-2024-04-22/pdf/2024-07496.pdf
Federal	Federal - USDA Food and Nutrition Service - Buy American final rule memo SP 23-2024.pdf	https://www.usda.gov/sites/default/files/guidance-documents/FNS.SP23-2024-buyAmericanCNFinalRule.pdf
Federal	Federal - USDA Food and Nutrition Service - Contracting with food service management companies guidance - 2016.pdf	https://www.usda.gov/sites/default/files/guidance-documents/fns.sp40cacfp12sfsp14-2016-updatedGuidanceContractingFSMC.pdf
Federal	Federal - USDA Food and Nutrition Service - Procurement questions memo SP 02-2010 - 2009.pdf	https://www.usda.gov/sites/default/files/guidance-documents/fns.sp02sfsp02cacfp02-2010-procurementQuestions.pdf
Federal	Federal - USDA Food and Nutrition Service - Using federal funds to purchase local foods memo SP 11-2025.pdf	https://www.usda.gov/sites/default/files/guidance-documents/fns.SP11-CACFP09-SFSP05-2025os.pdf
Texas	Texas - Comptroller - Procurement Guide v4.0 Supplement No 1.pdf	https://comptroller.texas.gov/purchasing/docs/96-1809-4.0-supplement.pdf
Texas	Texas - Comptroller - State Procurement and Contract Management Guide v4.0.pdf	https://comptroller.texas.gov/purchasing/docs/96-1809-4.0.pdf
Texas	Texas - Dallas-Fort Worth - Birdville ISD - Purchasing Manual - 2024-25.pdf	https://www.birdvilleschools.net/cms/lib/TX01000797/Centricity/Domain/10983/2024-2025%20Birdville%20ISD%20Purchasing%20Manual.pdf
Texas	Texas - Dallas-Fort Worth - City of Anna - Purchasing policy.pdf	https://www.annatexas.gov/DocumentCenter/View/4630
Texas	Texas - Dallas-Fort Worth - City of Carrollton - Purchasing policy - 2024.pdf	https://cityofcarrollton.com/home/showpublisheddocument/37961/638513883946570000
Texas	Texas - Dallas-Fort Worth - City of Dallas - DRIVE vendor policy.pdf	https://dallascityhall.com/departments/procurement/Documents/DRIVE%20Policy.pdf
Texas	Texas - Dallas-Fort Worth - City of Fort Worth - Procurement Manual (current).pdf	https://www.fortworthtexas.gov/files/assets/public/v/2/finance/transparency-information/procurement-transparency/adobe-searchable-file.pdf
Texas	Texas - Dallas-Fort Worth - Dallas County - Purchasing Manual - 2022.pdf	https://www.dallascounty.org/Assets/uploads/docs/purchasing/Purchasing-Manual-Revised-2022.pdf
Texas	Texas - Dallas-Fort Worth - Denton ISD - Purchasing Manual - 2022-23.pdf	https://www.dentonisd.org/cms/lib/TX21000245/Centricity/Domain/81/10.28.22%20Purchasing%20Manual%202022-2023.pdf
Texas	Texas - Dallas-Fort Worth - Plano ISD - Purchasing Manual - 2024.pdf	https://www.pisd.edu/cms/lib/TX02215173/Centricity/Domain/152/Plano%20ISD%20Purchasing%20Manual%202024.pdf
Texas	Texas - Dallas-Fort Worth - Tarrant County - Purchasing Policies and Procedures Manual - 2024.pdf	https://www.tarrantcountytx.gov/content/dam/main/purchasing/Policies%20and%20Procedures%20Manual/PoliciesProceduresManual03052024.pdf
Texas	Texas - Dallas-Fort Worth - Tarrant County College - Procurement Procedures Manual.pdf	https://www.tccd.edu/documents/community/business/procurement-documents/tcc-procurement-procedures-manual.pdf
Texas	Texas - Dallas-Fort Worth - Town of Addison - Purchasing Manual - 2023.pdf	https://addisontx.gov/files/sharedassets/main/v/1/finance/documents/purchasing_manual_2023.pdf
Texas	Texas - Education Code Ch 44 - School District Fiscal Management and Purchasing.pdf	https://tcss.legis.texas.gov/resources/ED/pdf/ED.44.pdf
Texas	Texas - Government Code Ch 2155 - State Purchasing General Rules.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2155.pdf
Texas	Texas - Government Code Ch 2156 - State Purchasing Methods.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2156.pdf
Texas	Texas - Government Code Ch 2157 - Purchase of IT and DIR Contracts.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2157.pdf
Texas	Texas - Government Code Ch 2158 - Miscellaneous State Purchasing.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2158.pdf
Texas	Texas - Government Code Ch 2254 - Professional and Consulting Services.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2254.pdf
Texas	Texas - Government Code Ch 2261 - State Contracting Standards.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2261.pdf
Texas	Texas - Government Code Ch 2262 - Statewide Contract Management.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2262.pdf
Texas	Texas - Government Code Ch 2269 - Construction Contracting Methods.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.2269.pdf
Texas	Texas - Government Code Ch 791 - Interlocal Cooperation Contracts.pdf	https://tcss.legis.texas.gov/resources/GV/pdf/GV.791.pdf
Texas	Texas - Local Government Code Ch 252 - Purchasing by Municipalities.pdf	https://tcss.legis.texas.gov/resources/LG/pdf/LG.252.pdf
Texas	Texas - Local Government Code Ch 262 - Purchasing by Counties.pdf	https://tcss.legis.texas.gov/resources/LG/pdf/LG.262.pdf
Texas	Texas - Local Government Code Ch 271 - Purchasing and Contracting Authority.pdf	https://tcss.legis.texas.gov/resources/LG/pdf/LG.271.pdf
Texas	Texas - TEA - FASRG Module 5 - Purchasing - 2019.pdf	https://tea.texas.gov/finance-and-grants/financial-accountability/fasrg/fasrg19-module5.pdf
Texas	Texas - Water Code Ch 49 - Water Districts General Law.pdf	https://tcss.legis.texas.gov/resources/WA/pdf/WA.49.pdf
Colorado	Colorado - C.R.S. Title 22 - Colorado Revised Statutes Title 22 Education, includes school district contracting - 2026.pdf	https://olls.info/crs/crs2026-title-22.pdf
Colorado	Colorado - C.R.S. Title 24 - Colorado Revised Statutes Title 24 State Government, includes Procurement Code articles 101 to 112 - 2026.pdf	https://olls.info/crs/crs2026-title-24.pdf
Colorado	Colorado - C.R.S. Title 29 - Colorado Revised Statutes Title 29 Local Government, includes intergovernmental cooperation 29-1-203 - 2026.pdf	https://olls.info/crs/crs2026-title-29.pdf
Colorado	Colorado - C.R.S. Title 30 - Colorado Revised Statutes Title 30 Counties, includes county bidding - 2026.pdf	https://olls.info/crs/crs2026-title-30.pdf
Colorado	Colorado - C.R.S. Title 31 - Colorado Revised Statutes Title 31 Municipalities, includes city public works bidding - 2026.pdf	https://olls.info/crs/crs2026-title-31.pdf
Colorado	Colorado - C.R.S. Title 32 - Colorado Revised Statutes Title 32 Special Districts, includes RTD and district bidding - 2026.pdf	https://olls.info/crs/crs2026-title-32.pdf
Colorado	Colorado - Denver - Adams County - Purchasing Policies and Procedures Manual - 2025.pdf	https://adamscountyco.gov/wp-content/uploads/2025/09/BF-Policy-Purchasing-Manual-2025.pdf
Colorado	Colorado - Denver - Arapahoe County - How to Do Business With Arapahoe County.pdf	https://files.arapahoeco.gov/Facilities%20and%20Fleet%20Management/How%20to%20Do%20Business%20With%20Arapahoe%20County.pdf
Colorado	Colorado - Denver - Aurora Public Schools - Purchasing Procedures DJB.pdf	https://aurorak12.org/UserFiles/Servers/Server_3217444/File/policies/djb%20-%20purchasing%20procedures.pdf
Colorado	Colorado - Denver - City and County of Denver - Executive Order 8 Contracts and Purchasing - 2025.pdf	https://www.denvergov.org/files/assets/public/v/1/executive-orders/documents/xo8_executed-11.18.2025.pdf
Colorado	Colorado - Denver - City and County of Denver - Executive Order 8 Memorandum A purchase order threshold increase - 2025.pdf	https://www.denvergov.org/files/assets/public/v/1/executive-orders/documents/2025/xo8-memo-a-2025-final-10k-po-threshold-increasedatesign.pdf
Colorado	Colorado - Denver - City and County of Denver - Fiscal Accountability Rule 8.1 Procurement of Goods and Related Services.pdf	https://denvergov.org/files/assets/public/v/1/finance/documents/fiscal-accountability/chapter-8-procurement-process/rule_8_1_procurement_of_goods_and_services_related_to_goods.pdf
Colorado	Colorado - Denver - City and County of Denver General Services - Purchasing Policy and Procedure Manual - 2017.pdf	https://www.denvergov.org/content/dam/denvergov/Portals/573/documents/Purchasing%20Policy%20Manual%2009202017.pdf
Colorado	Colorado - Denver - City of Aurora - Purchasing Policy BPM 2-08 - 2022.pdf	https://Auroragov.org/UserFiles/Servers/Server_1881137/Image/Departments/Internal%20Services%20and%20Human%20Resources/BPM%202-08%20Purchasing%20Policy%20Effective%2009%2030%202022.pdf
Colorado	Colorado - Denver - Douglas County - Purchasing Policy - 2025.pdf	https://www.douglas.co.us/documents/2025-purchasing-policy.pdf
Colorado	Colorado - Denver - Jefferson County - Procurement Policy.pdf	https://www.jeffco.us/DocumentCenter/View/302/Procurement-Policy-PDF
Colorado	Colorado - Denver - Jefferson County - Procurement Procedure.pdf	https://www.jeffco.us/DocumentCenter/View/303/Procurement-Procedure-PDF
Colorado	Colorado - Office of the State Architect - Public Projects bidding statutes and policy.pdf	https://osa.colorado.gov/sites/osa/files/documents/PublicProjects.pdf
Colorado	Colorado - State Purchasing and Contracts Office - Colorado Procurement Code and Rules combined, unofficial copy updated August 2026.pdf	https://osc.colorado.gov/sites/osc/files/documents/Unofficial%20Code%20&%20Rules%20Updated%2008-01-2026.pdf
Arizona	Arizona - Arizona Auditor General - Uniform System of Financial Records for Arizona School Districts, includes purchasing rules - 2026.pdf	https://www.azauditor.gov/sites/default/files/2026-06/USFR63025_0_0.pdf
Arizona	Arizona - Arizona Department of Education - School Procurement Training - 2024.pdf	https://www.azed.gov/sites/default/files/2024/06/Procurement%20Training.pdf
Arizona	Arizona - Phoenix - Chandler Unified School District - Purchasing Card Manual.pdf	https://www.cusd80.com/cms/lib/AZ01001175/Centricity/Domain/19/Purchasing%20Card%20Manual.pdf
Arizona	Arizona - Phoenix - City of Glendale - Procurement Policy FAP1 - 2025.pdf	https://www.glendaleaz.gov/files/assets/city/v/1/budget-amp-finance/documents/fap1-procurement-03425-final.pdf
Arizona	Arizona - Phoenix - City of Mesa - Management Policy 200 Procurement.pdf	https://www.mesaaz.gov/files/assets/public/v/1/business-development/procurement/managementpolicy200.pdf
Arizona	Arizona - Phoenix - City of Mesa - Procurement Rules - 2013.pdf	https://mesaaz.gov/home/showpublisheddocument/3242/635560882053870000
Arizona	Arizona - Phoenix - City of Phoenix - Procurement Process Fact Sheet.pdf	https://www.phoenix.gov/financesite/Documents/Fact%20Sheet%20City%20of%20Phoenix%20Procurement%20Process.pdf
Arizona	Arizona - Phoenix - City of Phoenix Public Transit - Procurement Policy for Third-Party Contracting.pdf	https://www.phoenix.gov/content/dam/phoenix/publictransitsite/documents/City_of_Phoenix_Procurement_Policy_for_Third-Party_Contracting.pdf
Arizona	Arizona - Phoenix - City of Scottsdale - Procurement Code.pdf	https://ww2.scottsdaleaz.gov/Assets/ScottsdaleAZ/Purchasing/Procurement+Code.pdf
Arizona	Arizona - Phoenix - City of Tempe - City Code Chapter 26A Procurement - 2016.pdf	https://tempe.gov/home/showpublisheddocument/50638/636300134965530000
Arizona	Arizona - Phoenix - City of Tempe - Marketing to Tempe Supplier Handbook - 2023.pdf	https://tempe.gov/home/showpublisheddocument/95574/638131771622070000
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 1 General Provisions.pdf	https://www.maricopa.gov/DocumentCenter/View/29805
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 10 Intergovernmental Procurement.pdf	https://www.maricopa.gov/DocumentCenter/View/6516
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 2 Procurement Organization.pdf	https://www.maricopa.gov/DocumentCenter/View/6508
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 3 Operating Procedures.pdf	https://www.maricopa.gov/DocumentCenter/View/41107
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 3 Source Selection and Contract Award.pdf	https://www.maricopa.gov/DocumentCenter/View/6509
Arizona	Arizona - Phoenix - Maricopa County - Procurement Code Article 5 Construction.pdf	https://www.maricopa.gov/DocumentCenter/View/6511
Arizona	Arizona - State Procurement Office - Arizona Procurement Code, A.R.S. Title 41 Chapter 23 and A.A.C. Title 2 Chapter 7 combined - 2025.pdf	https://spo.az.gov/sites/default/files/2025-05/Arizona%20Procurement%20Code_04-25.pdf
Arizona	Arizona - State Procurement Office - Technical Bulletin 030 Mandatory Statewide and Cooperative Contracts - 2025.pdf	https://spo.az.gov/sites/default/files/2025-09/TB%20030-Mandatory%20Statewide%20&%20Co-Op%20Contracts_r1_09-12-25V2.pdf
Alabama	Alabama - Alabama Department of Examiners of Public Accounts - Competitive bid and public works law manual for counties and local entities, includes j.pdf	https://alaleg.gov/files/pdf/eopa/publications/county-local-bid.pdf
Alabama	Alabama - Alabama Department of Examiners of Public Accounts - Competitive bid and public works law manual for state entities - 2025.pdf	https://alaleg.gov/files/pdf/eopa/publications/State-Competitive-Bid.pdf
Alabama	Alabama - Alabama Department of Finance - State procurement rules chapter 355-4-3 methods of procurement - 2026.pdf	https://admincode.alaleg.gov/api/chapter/355-4-3
Alaska	Alaska - Department of Administration - Alaska Administrative Manual Chapter 81 Procurement.pdf	https://doa.alaska.gov/dof/manuals/aam/resource/81.pdf
Alaska	Alaska - Department of Administration - Formal Procurement Matrix.pdf	https://oppm.doa.alaska.gov/media/1448/formalmatrix.pdf
Alaska	Alaska - Department of Administration - Procurement Information Messages, current.pdf	https://oppm.doa.alaska.gov/media/1751/current-pims.pdf
Alaska	Alaska - Department of Administration - Public Procurement Manual Level 1 - 2024.pdf	https://oppm.doa.alaska.gov/media/1531/alaska_public_procurement_manual_level_i.pdf
Alaska	Alaska - Department of Administration - Public Procurement Manual Level 2 - 2024.pdf	https://oppm.doa.alaska.gov/media/1529/alaska_public_procurement_manual_level_ii.pdf
Alaska	Alaska - Department of Administration - Public Procurement Manual Level 3 - 2024.pdf	https://oppm.doa.alaska.gov/media/1530/alaska_public_procurement_manual_level_iii.pdf
Alaska	Alaska - Department of Administration - Small Procurement Matrix of dollar limits - 2024.pdf	https://oppm.doa.alaska.gov/media/1455/smallmatrix.pdf
Alaska	Alaska - Department of Administration - State Procurement Regulations 2 AAC 12, agency copy with amendments through 2014.pdf	https://ssoa.doa.alaska.gov/media/1447/purchasing-regulations-2-aac-12.pdf
Alaska	Alaska - Matanuska-Susitna Borough - Matanuska-Susitna Borough - How to Do Business With the Purchasing Division.pdf	https://matsugov.us/docs/general/18842/how-to-do-business-with-the-msb-purchasing-division.pdf
Arkansas	Arkansas - Arkansas Department of Finance and Administration - City and county purchasing threshold adjustment notice - 2025.pdf	https://dfa.arkansas.gov/wp-content/uploads/01012025_adjustment_notice.pdf
Arkansas	Arkansas - Arkansas Office of State Procurement - Cooperative procurement policy - 2025.pdf	https://sas.arkansas.gov/wp-content/uploads/OSP-Policy-Cooperative-Procurements-081925.pdf
Arkansas	Arkansas - Arkansas Office of State Procurement - Office of State Procurement rules 19 CAR part 1 - 2026.pdf	https://sas.arkansas.gov/wp-content/uploads/FINAL.-Procurement-19CARpt.1-OSP.pdf
Arkansas	Arkansas - Arkansas Office of State Procurement - Procurement Laws and Rules compilation - 2026.pdf	https://sas.arkansas.gov/wp-content/uploads/Procurement-Laws-and-Rules-Compilation-2026v.pdf
Arkansas	Arkansas - Arkansas Office of State Procurement - Procurement thresholds - 2025.pdf	https://sas.arkansas.gov/wp-content/uploads/Procurement-Thresholds-070725.pdf
Arkansas	Arkansas - Little Rock - City of Little Rock - Purchasing guidelines October 2022.pdf	https://littlerock.gov/wp-content/uploads/procurment-policies-and-procedures.pdf
California	California - Department of General Services - Leveraged Procurement Agreements Brochure, how local agencies buy from state contracts.pdf	https://www.dgs.ca.gov/-/media/Divisions/PD/Acquisitions/LPA/LPA_Brochure_1.pdf
California	California - Department of General Services - State Contracting Manual Volume 1 - 2026.pdf	https://www.dgs.ca.gov/-/media/Divisions/OLS/Resources/SCM-VI---06-2026-Update/SCM-V1-Full-Version-June-2026-Final.pdf
California	California - Department of General Services - State Contracting Manual Volume 2 Procurement.pdf	https://www.dgs.ca.gov/-/media/Divisions/PD/PTCS/OPPL/SCM/SCM-Vol2-PDF.pdf
California	California - Los Angeles - County of Los Angeles - Purchasing Policy A-0300 Departmental Authority and dollar limits - 2016.pdf	https://doingbusiness.lacounty.gov/wp-content/uploads/2018/01/A-0300.pdf
California	California - Los Angeles - County of Los Angeles - Purchasing Policy M-1100 Bid Protest - 2004.pdf	https://doingbusiness.lacounty.gov/wp-content/uploads/2018/01/M-1100.pdf
California	California - Los Angeles - Los Angeles Unified School District - Procurement Manual 9th Edition.pdf	https://www.lausd.org/cms/lib/CA01000043/Centricity/Domain/98/Procurement_Manual_9th_Edition.pdf
California	California - Los Angeles County Office of Education - School Bid Threshold Bulletin 7088.pdf	https://www.lacoe.edu/content/dam/lacoeedu/bulletin/7088.pdf
California	California - San Diego - City of San Diego - Procurement Manual.pdf	https://www.sandiego.gov/sites/default/files/sd_procurement_manual.pdf
California	California - State Controller CUCCAC - Uniform Construction Cost Accounting Frequently Asked Questions.pdf	https://sco.ca.gov/Files-ARD-Local/8a_cuccac_faqs.pdf
California	California - State Controller CUCCAC - Uniform Construction Cost Accounting Manual for local agencies, 2025 edition, copy on City of Ojai site.pdf	https://ojai.ca.gov/DocumentCenter/View/2715/cuccac-manual-2025-edition
Connecticut	Connecticut - Department of Administrative Services - General Letter 71 agency guidance - 2025.pdf	https://portal.ct.gov/das/-/media/das/procurement-services/contracting/gl71-2025/gl71-101-current.pdf?rev=1b9f508527b64baa967d2280ab989009
Connecticut	Connecticut - Department of Administrative Services - General Letter 71 state agency purchasing limits - 2025.pdf	https://portal.ct.gov/das/-/media/das/procurement-services/contracting/gl71-2025/gl71-current.pdf?rev=879b8fef4e8f45dfaa813cef799e92d5
Connecticut	Connecticut - Department of Administrative Services - Purchasing 101 guidance.pdf	https://portal.ct.gov/-/media/das/procurement-services/contracting/purchasing-101/purchasing-101-guidance.pdf
Connecticut	Connecticut - Office of Policy and Management - Procurement standards for personal service and purchase of service contracts - 2014.pdf	https://portal.ct.gov/opm/-/media/opm/procurmentstandards12514pdf.pdf?rev=6afd7bab095741b8a0884ac3554fcae9&hash=3D1E95882C1D586206C3B84561EEDDDA
Connecticut	Connecticut - Public Act 25-92 - 2025 act raising municipal sealed bidding exemption limit to 35000.pdf	https://www.cga.ct.gov/2025/act/pa/pdf/2025PA-00092-R00SB-01184-PA.pdf
Delaware	Delaware - City of Newark - Purchasing manual.pdf	https://newarkde.gov/DocumentCenter/View/19323/Newark-Purchasing-Manual_FINAL
Delaware	Delaware - Government Support Services - Buying for the State guide.pdf	https://mymarketplace.delaware.gov/documents/buying-for-the-state-guide.pdf
Delaware	Delaware - Government Support Services - Cooperative contract process.pdf	https://mymarketplace.delaware.gov/documents/cooperative-contract-process.pdf
Delaware	Delaware - Government Support Services - Professional services three quote guidelines.pdf	https://mymarketplace.delaware.gov/documents/pro-services-three-quote-guidance.pdf
Delaware	Delaware - Office of Management and Budget - State accounting manual chapter 5 procurement.pdf	https://budget.delaware.gov/accounting-manual/documents/chapter05.pdf
Delaware	Delaware - Title 29 including Ch 69 - State procurement code within full Title 29.pdf	https://delcode.delaware.gov/title29/Title29.pdf
District of Columbia	District of Columbia - 27 DCMR - Contracts and procurement regulations 1988 base edition.pdf	https://ocp.dc.gov/sites/default/files/dc/sites/ocp/publication/attachments/dcmr27All.pdf
District of Columbia	District of Columbia - Mayor - Procurement Reform Amendment Act of 2026 proposed bill.pdf	https://mayor.dc.gov/sites/default/files/dc/sites/mayormb/release_content/attachments/Procurement_Reform_Amendment_Act_of_2026.pdf
District of Columbia	District of Columbia - Office of Contracting and Procurement - Procurement Practices Reform Act of 2010 as enacted - 2011.pdf	https://ocp.dc.gov/sites/default/files/dc/sites/ocp/publication/attachments/PPRA.pdf
District of Columbia	District of Columbia - Office of Contracting and Procurement - Procurement authority chart - 2019.pdf	https://ocp.dc.gov/sites/default/files/dc/sites/ocp/page_content/attachments/Procurement%20Authority%20Chart%20%28May%206%2C%202019%29.pdf
Florida	Florida - Florida Department of Financial Services - Reference guide for state expenditures.pdf	https://www.myfloridacfo.com/docs-sf/accounting-and-auditing-libraries/manuals/agencies/reference-guide-for-state-expenditures.pdf
Florida	Florida - Florida State Board of Education Rule 6A-1.012 - School district purchasing rule including cooperative buying, St Johns County Schools copy.pdf	https://www.stjohns.k12.fl.us/purchasing/wp-content/uploads/sites/30/2026/02/Florida-State-Board-of-Education-Rule-6A-1.012.pdf
Florida	Florida - Jacksonville - City of Jacksonville - Procurement Manual July 1 2024.pdf	https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx
Florida	Florida - Miami - Miami-Dade County - Implementing Order 3-38 procurement procedures.pdf	https://documents.miamidade.gov/ao-io/IO/IO-03-38.pdf
Florida	Florida - Miami - Miami-Dade County - Procurement Guidance and Best Practices Manual.pdf	https://www.miamidade.gov/resources/strategic-procurement/documents/procurement-guidance-and-best-practices-manual.pdf
Georgia	Georgia - Atlanta - Fulton County - Purchasing standard operating procedures May 2024.pdf	https://fultoncountyga.gov/-/media/Departments/Purchasing-and-Contract-Compliance/Purchasing-SOP-Standard-Operating-Procedures-5-14-24.pdf
Georgia	Georgia - Georgia Department of Administrative Services - Competitive bid threshold scenarios and guidance - 2025.pdf	https://doas.ga.gov/sites/default/files/2025-12/Georgia%20Competitive%20Bid%20Threshold%20Sample%20Scenarios%20and%20Guidance%20121825b.pdf
Georgia	Georgia - Georgia Department of Administrative Services - Georgia Procurement Manual June 2026 updates announcement.pdf	https://doas.ga.gov/sites/default/files/2026-06/SPD%20Official%20Announcement%2026%2008%20GPM%20Updates%20for%20GA%20AT%20WORK%20Executed.pdf
Georgia	Georgia - Georgia Department of Administrative Services - Georgia Procurement Manual version 12 - 2026.pdf	https://doas.ga.gov/sites/default/files/2026-02/Georgia%20Procurement%20Manual%20V12%20February%202026.pdf
Georgia	Georgia - Georgia Department of Education - School district financial manual chapter on purchases.pdf	https://www.GaDOE.org/Finance-and-Business-Operations/Financial-Review/Documents/LUAS%20Manual/FMGLUA%20Chapt%20IV-4%20Purchases.pdf
Georgia	Georgia - Georgia House Bill 322 - Local government bid posting on the Georgia Procurement Registry - 2019.pdf	https://doas.ga.gov/sites/default/files/assets/State%20Purchasing/GA%20Code/HB%20322%20Amended%20Local%20Govt%20Use%20of%20GPR.pdf
Georgia	Georgia - OCGA 36-91-20 - Local public works bidding and advertisement law.pdf	https://doas.ga.gov/sites/default/files/assets/State%20Purchasing/GA%20Code/OCGA%2036%2091%2020%20Public%20Works%20Advertisement.pdf
Hawaii	Hawaii - HRS Chapter 103D - Hawaii Public Procurement Code, 2017 chapter PDF.pdf	https://data.capitol.hawaii.gov/sessions/session2017/HRS-Chapter-PDF's/HRS_0103D.pdf
Hawaii	Hawaii - Office of Administrative Hearings - Hawaii Public Procurement Code Desk Reference, HRS 103D annotated - 2025.pdf	https://cca.hawaii.gov/wp-content/uploads/2026/03/2025-Public-Procurement-Code-Desk-Reference.pdf
Hawaii	Hawaii - State Procurement Office - Cooperative Purchasing presentation - 2018.pdf	https://spo.hawaii.gov/wp-content/uploads/2018/11/Cooperative-Purchasing-SPOCon-2018.pdf
Hawaii	Hawaii - State Procurement Office - HAR 3-122 Source Selection and Contract Formation.pdf	https://spo.hawaii.gov/wp-content/uploads/2013/11/3-122.pdf
Hawaii	Hawaii - State Procurement Office - HAR 3-122 amendments to subchapters 6 to 9 - 2025.pdf	https://spo.hawaii.gov/wp-content/uploads/2023/04/RAM-HAR-3-122-Subchapters-6-to-9_am_FINAL_100125-1.pdf
Hawaii	Hawaii - State Procurement Office - HAR 3-128 Governmental Relations and Cooperative Purchasing.pdf	https://spo.hawaii.gov/wp-content/uploads/2013/11/har3-128ram.pdf
Hawaii	Hawaii - State Procurement Office - Small Purchases Quick Reference Guide - 2021.pdf	https://spo.hawaii.gov/wp-content/uploads/2021/01/HI-SPO-120_QRG_Small_Purchases_Method_of_Procurement.pdf
Idaho	Idaho - Boise - Boise County - Procurement Policy and Procedure Manual - 2023.pdf	https://www.boisecounty.us/wp-content/uploads/2023/01/Res-2023-01-Procurement-Policy-Procedure-Manual.pdf
Idaho	Idaho - Boise - City of Meridian - Purchasing Policy.pdf	https://cms.meridiancity.org/media/1gdpusif/purchasing-policy.pdf
Idaho	Idaho - Division of Purchasing - Rules of the Division of Purchasing IDAPA 38.05.01.pdf	https://adminrules.idaho.gov/rules/current/38/380501.pdf
Idaho	Idaho - Idaho Code Title 67 Chapter 23 - Miscellaneous Provisions, includes joint powers 67-2326 to 67-2333.pdf	https://legislature.idaho.gov/wp-content/uploads/statutesrules/idstat/Title67/T67CH23.pdf
Idaho	Idaho - Idaho Code Title 67 Chapter 28 - Purchasing by Political Subdivisions.pdf	https://legislature.idaho.gov/wp-content/uploads/statutesrules/idstat/Title67/T67CH28.pdf
Idaho	Idaho - Idaho Code Title 67 Chapter 92 - State Procurement Act.pdf	https://legislature.idaho.gov/wp-content/uploads/statutesrules/idstat/Title67/T67CH92.pdf
Illinois	Illinois - Chicago - City of Chicago - Procurement fundamentals resource guide - 2023.pdf	https://www.chicago.gov/content/dam/city/depts/dps/Outreach/Resource%20Guide_ProcurementFundamentals_Aug2023_FINAL.pdf
Illinois	Illinois - Chicago - Lake County - Purchasing ordinance chapter 33 - 2021.pdf	https://www.lakecountyil.gov/DocumentCenter/View/76280/Chapter-33--Purchasing-92221-with-hyperlinks
Illinois	Illinois - Chief Procurement Office General Services - Joint purchasing guide for participant agencies on small purchases of 20000 dollars and above -.pdf	https://cpo-general.illinois.gov/content/dam/soi/en/web/cpo-general/general/upp-documents/participant-agency-jp-small-purchase-20000-and-above-v25-3-published-04-10-2025.pdf
Illinois	Illinois - Chief Procurement Office General Services - Notice 2023.01 small purchase maximum - 2022.pdf	https://cpo-general.illinois.gov/content/dam/soi/en/web/cpo-general/general/documents/cpo-notice-2023-01-small-purchase-maximum.pdf
Illinois	Illinois - Chief Procurement Office General Services - Notice 2026.01 legislative updates to procurement law - 2025.pdf	https://cpo-general.illinois.gov/content/dam/soi/en/web/cpo-general/documents/cpo-notice-2026-01-2025-legislative-updates.pdf
Illinois	Illinois - State Board of Education - School procurement guidance - 2026.pdf	https://www.isbe.net/Documents/N-Procurement.pdf
Indiana	Indiana - State Board of Accounts - Purchasing rules presentation for local governments - 2024.pdf	https://www.in.gov/dA/b6c44dac96/2024-IDOA-Procurement-Conference-SBOA-WEBSITE.pdf?language_id=1
Indiana	Indiana - State Board of Accounts - School purchasing seminar with dollar limits - 2025.pdf	https://www.in.gov/sboa/files/IASBO-Purchasing-Seminar-4-10-25-1THJW.pdf
Indiana	Indiana - State Board of Accounts - State agency procurement manual chapter 5 - 2025.pdf	https://www.in.gov/sboa/files/CH05-Procurement_9-25.pdf
Indiana	Indiana - Title 36 Article 1 - Local government law including interlocal cooperation and public works bidding - 2026.pdf	https://iga.in.gov/ic/2026/Title_36/Article_1.pdf
Iowa	Iowa - Administrative Code 11-117 - Procurement of goods and services of general use rules.pdf	https://www.legis.iowa.gov/docs/iac/chapter/11.117.pdf
Iowa	Iowa - Chapter 26 - Public construction bidding law.pdf	https://www.legis.iowa.gov/docs/code/26.pdf
Iowa	Iowa - Chapter 28E - Joint exercise of governmental powers.pdf	https://www.legis.iowa.gov/docs/code/28e.pdf
Iowa	Iowa - Chapter 8A - Department of Administrative Services statute including state purchasing.pdf	https://www.legis.iowa.gov/docs/code/8A.pdf
Iowa	Iowa - Des Moines - Polk County - Internal procurement policies.pdf	https://www.polkcountyiowa.gov/media/itjlvsob/internal-procurement-policies.pdf
Kansas	Kansas - Department of Administration - Prior authorization training manual for non-competitive procurements.pdf	https://admin.ks.gov/media/cms/Prior_Authorizations_Training_Manual_817a22634944a.pdf
Kansas	Kansas - Department of Administration - Understanding State of Kansas procurement processes.pdf	https://admin.ks.gov/media/cms/Understanding_State_of_Kansas_Procurement_Processes_352b3b744a24e.pdf
Kansas	Kansas - Department of Education - School district competitive bidding guidelines.pdf	https://www.ksde.gov/docs/default-source/sf/competv-bid-guide.pdf?sfvrsn=a4eaa3ad_5
Kansas	Kansas - Wichita - Sedgwick County - Purchasing and contracting procedures charter resolution 68 - 2017.pdf	https://sedgwickcounty.org/media/66401/2401-charter-68-purchasing-and-contracting-procedures.pdf
Kentucky	Kentucky - KRS 424.260 - Local government bid advertising threshold law - 2026.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=57560
Kentucky	Kentucky - KRS 45A.100 - Small purchases by state agencies.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=54630
Kentucky	Kentucky - KRS 45A.300 - Cooperative purchasing by state and local public bodies.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=57792
Kentucky	Kentucky - KRS 45A.365 - Competitive sealed bidding for local public agencies.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=42084
Kentucky	Kentucky - KRS 45A.385 - Small purchases by local public agencies - 2026.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=57307
Kentucky	Kentucky - KRS 45A.420 - Local cooperative purchasing, price agreements and school districts.pdf	https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=57308
Kentucky	Kentucky - Kentucky Finance and Administration Cabinet - Commonwealth of Kentucky Procurement Manual - 2024.pdf	https://finance.ky.gov/eProcurement/ResourcesSupport/Kentucky%20Procurement%20Manual.pdf
Kentucky	Kentucky - Kentucky Finance and Administration Cabinet - Manual of Policies and Procedures - 2026.pdf	https://finance.ky.gov/office-of-the-secretary/Documents/FAP%20Manual_Rev%20May%202026.pdf
Louisiana	Louisiana - Louisiana Legislative Auditor - Louisiana Procurement Code summary.pdf	https://app.lla.la.gov/llala.nsf/27670DBD4E563BE986257AC2004F9253/$FILE/Louisiana%20Procurement%20Code.pdf
Louisiana	Louisiana - Louisiana Legislative Auditor - Procurement Code summary chart.pdf	https://app.lla.la.gov/llala.nsf/33FA3CD101D59493862588AD0058C6A7/$FILE/Louisiana%20Procurement%20Code%20Summary%20Chart.pdf
Louisiana	Louisiana - Louisiana Legislative Auditor - Public Bid Law summary and questions for local governments.pdf	https://app.lla.la.gov/llala.nsf/87BD5C74CB17E03686257AB8006F37DE/$FILE/Public%20Bid%20Law%20FAQ.pdf
Louisiana	Louisiana - Louisiana Legislative Auditor - Public bid flow charts.pdf	https://app.lla.la.gov/llala.nsf/124B7252A7BF539186258485004DF3F6/$FILE/Public%20Bid%20Flow%20Charts.pdf
Louisiana	Louisiana - Louisiana Legislature Act 665 of 2026 - Local government group purchasing organization law - 2026.pdf	https://www.legis.la.gov/Legis/ViewDocument.aspx?d=1480598
Louisiana	Louisiana - Louisiana Office of State Procurement - Procurement Handbook.pdf	https://www.doa.la.gov/media/ovshqpog/procurement-handbook.pdf
Louisiana	Louisiana - Louisiana Office of State Procurement - Purchasing and professional services contracts rules and regulations - 2018.pdf	https://www.doa.la.gov/media/rdxp1dev/rulesreg-title34_part_i-chapter55andpartv.pdf
Louisiana	Louisiana - New Orleans - City of New Orleans - Federal grant purchasing procedures - 2024.pdf	https://www.nola.gov/getattachment/NEXT/Purchasing/Topics/Policies,-Procedures,-Forms-and-Templates/CNO-Federal-Purchasing-Procedures_v-10-3-26-24-FINAL.pdf/?lang=en-US
Maine	Maine - Bangor - City of Bangor - Procurement policy.pdf	https://bangormaine.gov/filestorage/318/360/Procurement_Policy.pdf
Maine	Maine - Department of Education - Child nutrition procurement quick guide - 2026.pdf	https://www.maine.gov/doe/sites/maine.gov.doe/files/inline-files/Child%20Nutrition%20-%20Procurement%20Quick%20Guide%20-%203.16.2026.pdf
Maine	Maine - Department of Education - School bidding and purchasing guidance - 2021.pdf	https://apps.web.maine.gov/doe/sites/maine.gov.doe/files/inline-files/Bidding%20and%20Purchasing%2001052021%20%281%29.pdf
Maine	Maine - Division of Procurement Services - Guide to procurement of services over 10000.pdf	https://www.maine.gov/dafs/bbm/procurementservices/sites/maine.gov.dafs.bbm.procurementservices/files/inline-files/Procurement%20for%20Services%20Over%20%2410000.FINAL_.pdf
Maine	Maine - Title 30-A Ch 115 - Interlocal cooperation law.pdf	https://legislature.maine.gov/statutes/30-a/title30-Ach115.pdf
Maine	Maine - Title 30-A s 124 - County competitive bidding law.pdf	https://www.legislature.maine.gov/statutes/30-A/title30-Asec124.pdf
Maine	Maine - Title 5 Ch 155 - State purchases law.pdf	https://www.legislature.maine.gov/statutes/5/title5ch155.pdf
Maryland	Maryland - Baltimore - Anne Arundel County - Purchasing Regulations - 2026.pdf	https://www.aacounty.org/sites/default/files/2023-03/purchasing-regulations.pdf
Maryland	Maryland - Board of Public Works - Proposed changes to COMAR Title 21 notice 26-029-P - 2026.pdf	https://bpw.maryland.gov/Documents/Procurement/Title%2021%20State%20Procurement%20Regulations.pdf
Maryland	Maryland - Education Article 5-112 - School system bidding law - 2024.pdf	https://mgaleg.maryland.gov/2024RS/Statute_Web/ged/5-112.pdf
Maryland	Maryland - Office of State Procurement - Agency requests for intergovernmental cooperative purchasing agreements - 2023.pdf	https://procurement.maryland.gov/wp-content/uploads/sites/12/2023/05/PP-Individual-Agency-Requests-for-ICPAs.v2-08.04.2023.pdf
Maryland	Maryland - Office of State Procurement - Maryland Procurement Manual version 3 - 2022.pdf	https://procurement.maryland.gov/wp-content/uploads/sites/12/2022/12/Maryland-Procurement-Manual-v3-December-2022.pdf
Maryland	Maryland - State Finance and Procurement 13-103 - Competitive sealed bids law - 2024.pdf	https://mgaleg.maryland.gov/2024RS/Statute_Web/gsf/13-103.pdf
Maryland	Maryland - State Finance and Procurement 13-109 - Small procurements law - 2026.pdf	https://mgaleg.maryland.gov/2026RS/Statute_Web/gsf/13-109.pdf
Maryland	Maryland - State Finance and Procurement 13-110 - Intergovernmental cooperative purchasing law - 2026.pdf	https://mgaleg.maryland.gov/2026RS/Statute_Web/gsf/13-110.pdf
Massachusetts	Massachusetts - 801 CMR 21.00 - State procurement regulation for commodities and services.pdf	https://www.mass.gov/doc/801-cmr-21-procurement-of-commodities-or-services-including-human-and-social-services/download
Massachusetts	Massachusetts - Department of Revenue Division of Local Services - Intermunicipal agreements guide.pdf	https://www.mass.gov/doc/intermunicipalagreementspdf/download
Massachusetts	Massachusetts - Office of the Inspector General - Chapter 30B Manual for local purchasing - 2026.pdf	https://maoig.gov/wp-content/uploads/Chapter-30B-Manual-2026.pdf
Massachusetts	Massachusetts - Office of the Inspector General - Procurement charts dollar thresholds.pdf	https://maoig.gov/wp-content/uploads/Procurement-Charts-1.pdf
Massachusetts	Massachusetts - Operational Services Division - Conducting Best Value Procurements Handbook.pdf	https://www.mass.gov/doc/conducting-best-value-procurements-handbook/download
Michigan	Michigan - Act 431 of 1984 - Management and Budget Act including state purchasing - 2026.pdf	https://www.legislature.mi.gov/documents/mcl/archive/2026/June/mcl-Act-431-of-1984.pdf
Michigan	Michigan - Act 7 of 1967 - Urban Cooperation Act.pdf	https://www.legislature.mi.gov/documents/mcl/pdf/mcl-act-7-of-1967-ex-sess-.pdf
Michigan	Michigan - Chapter 124 - Municipal law including intergovernmental contracts and cooperation.pdf	https://www.legislature.mi.gov/documents/mcl/pdf/mcl-chap124.pdf
Michigan	Michigan - Department of Education - School competitive bid dollar limits for fiscal year 2026 - 2025.pdf	https://www.michigan.gov/mde/-/media/Project/Websites/mde/Memos/2025/10/Thresholds-for-Competitive-Bids-Posting.pdf?rev=a3c247168c334081bb2e5ea5953b5f04
Michigan	Michigan - Department of Technology Management and Budget - Administrative guide policy 0510 purchasing.pdf	https://www.michigan.gov/dtmb/-/media/Project/Websites/dtmb/Law-and-Policies/Admin-Guide/500/POLICY-0510-Purchasing.pdf
Michigan	Michigan - Department of Technology Management and Budget - Procurement policy manual chapter 5 pre-solicitation - 2015.pdf	https://www.michigan.gov/-/media/Project/Websites/dtmb/Procurement/documents/MPPM/Chapter_5__PreSolicitation.pdf
Michigan	Michigan - Detroit - City of Detroit - Procurement of goods and services policy - 2024.pdf	https://detroitmi.gov/sites/detroitmi.localhost/files/2024-09/200-FIN-Procurement%20of%20Goods%20and%20Services-v.1.pdf
Michigan	Michigan - Detroit - Wayne County - Procurement ordinance - 2026.pdf	https://www.waynecountymi.gov/files/content/mainsite/v/12/government/departments/management-budget/procurement/procurement-ordinance.pdf
Minnesota	Minnesota - Chapter 16C - State Procurement statute.pdf	https://www.revisor.mn.gov/statutes/cite/16C/pdf
Minnesota	Minnesota - Chapter 471 - Municipal rights powers duties including municipal contracting law 471.345.pdf	https://www.revisor.mn.gov/statutes/cite/471/pdf
Minnesota	Minnesota - Office of State Procurement - Authority for Local Purchase manual.pdf	https://osp.admin.mn.gov/sites/osp/files/pdf/alpmanual.pdf
Minnesota	Minnesota - Office of the State Auditor - City bidding and contract requirements with dollar limits - 2025.pdf	https://www.auditor.state.mn.us/media/jgpleuza/city-bidding-and-contract-requirements.pdf
Minnesota	Minnesota - Office of the State Auditor - County bidding and contract requirements with dollar limits - 2026.pdf	https://auditor.state.mn.us/media/jdlfty1p/2026-county-bidding-and-contract-requirements.pdf
Minnesota	Minnesota - Office of the State Auditor - Legal compliance audit guide for school districts including bid laws - 2025.pdf	https://www.auditor.state.mn.us/media/ntaaebvs/2025guideschooldistricts.pdf
Minnesota	Minnesota - Section 471.59 - Joint exercise of powers law.pdf	https://www.revisor.mn.gov/statutes/cite/471.59/pdf
Mississippi	Mississippi - Mississippi Department of Finance and Administration - Procurement Manual chapter 7 intergovernmental relations and cooperative purchasi.pdf	https://www.dfa.ms.gov/sites/default/files/Office%20of%20Purchasing%2C%20Travel%20and%20Fleet%20Home/Marketing%2C%20Travel%2C%20Card%20Program/Procurement%20Manual/chapter7.pdf
Mississippi	Mississippi - Mississippi Department of Finance and Administration - Procurement Manual effective September 8 2026.pdf	https://www.dfa.ms.gov/sites/default/files/Office%20of%20Purchasing%2C%20Travel%20and%20Fleet%20Home/Resources%20Manuals%20Guidelines/Procurement%20Manual%20Effective%209.8.2026.pdf
Mississippi	Mississippi - Mississippi Department of Information Technology Services - Technology Procurement Handbook - 2026.pdf	https://www.its.ms.gov/sites/default/files/ProcurementPDFs/UPDATED%20PROCUREMENT%20HANDBOOK%208.14.26.pdf
Mississippi	Mississippi - Mississippi State Auditor - County purchase clerk training manual - 2023.pdf	https://www.osa.ms.gov/sites/default/files/Resources/Purchasing/purchase-manual.pdf
Mississippi	Mississippi - Mississippi State Auditor - Purchase law summary for state and local agencies - 2026.pdf	https://www.osa.ms.gov/sites/default/files/Resources/Purchasing/Purchase_Law_Update.pdf
Missouri	Missouri - 1 CSR 40-1 - State purchasing and materials management rules.pdf	https://www.sos.mo.gov/cmsimages/adrules/csr/current/1csr/1c40-1.pdf
Missouri	Missouri - Department of Elementary and Secondary Education - School meals questions and answers on cooperative purchasing - 2017.pdf	https://dese.mo.gov/media/pdf/sp-05-2017-qa-purchasing-goods-and-services-using-cooperative-agreements-agents-and-third
Missouri	Missouri - Office of Administration - Cooperative procurement program manual for local governments - 2018.pdf	https://oa.mo.gov/sites/default/files/cooperative-procurement-program-manual.pdf
Montana	Montana - Billings - City of Billings - Purchasing Procedures - 2025.pdf	https://billingsmt.gov/DocumentCenter/View/53808/2025-PURCHASING-PROCEDURES
Montana	Montana - Billings - Yellowstone County - Purchasing Policy 25-139 - 2025.pdf	https://www.yellowstonecountymt.gov/BOCCDocs/2025/BOCCREG/20251230_1525/15899_Yellowstone_County_Purchasing_Policy_25-139.pdf
Montana	Montana - Department of Commerce - Procurement Presentation for local project grants.pdf	https://commerce.mt.gov/_shared/comdev/TSEP/docs/Project/ToolKits/Procurement-Presentation.pdf
Montana	Montana - Department of Natural Resources and Conservation - Purchasing and Procurement Guide for conservation districts.pdf	https://dnrc.mt.gov/_docs/conservation/CDBureau/cd-resource-documents/02-Purchasing-Procurement-Guide.pdf
Montana	Montana - Missoula - Missoula County - Purchasing Policy - 2022.pdf	https://www.missoulacounty.us/media/yi4p4wko/purchasing-policy-20222.pdf
Montana	Montana - State Procurement Bureau - State of Montana Procurement Manual.pdf	https://spb.mt.gov/SPBM_A_Chapters_State-of-Montana-Procurement-Manual1.pdf
Nebraska	Nebraska - Department of Administrative Services - Exceptions to competitive bidding policy.pdf	https://das.nebraska.gov/materiel/docs/NE_DAS_Materiel_SPB_Policy-Exceptions_to_Competitive_Bidding.pdf
Nebraska	Nebraska - Department of Administrative Services - State procurement manual - 2024.pdf	https://das.nebraska.gov/materiel/docs/NE_DAS_Materiel_SPB_Procedure-Procurement_Manual.pdf
Nebraska	Nebraska - Department of Education - School district bidding requirements - 2025.pdf	https://www.education.ne.gov/wp-content/uploads/2025/09/SchDistBidReqDoc_9-25-2025.pdf
Nebraska	Nebraska - Lincoln - City of Lincoln and Lancaster County - Federal procurement manual.pdf	https://www.lancaster.ne.gov/DocumentCenter/View/7220/Federal-Procurement-Manual
Nebraska	Nebraska - Lincoln - Lancaster County - Purchasing manual dollar limits resolution R-19-0019 - 2019.pdf	https://www.lancaster.ne.gov/DocumentCenter/View/2359/Resolution-R-19-0019-PDF
Nevada	Nevada - Las Vegas - City of Las Vegas - Purchasing Business Guide.pdf	https://files.lasvegasnevada.gov/purchasing/Purchasing-Business-Guide.pdf
Nevada	Nevada - Las Vegas - Clark County - Doing Business with Clark County - 2025.pdf	https://www.clarkcountynv.gov/assets/documents/business/business_opportunities/r-doing-business-with-clark-county-presentation-1-22-25-3.pdf
Nevada	Nevada - Las Vegas - Clark County School District - Regulation 3310 Purchasing Guides.pdf	https://ccsd.net:443/district/policies-regulations/pdf/3310_R.pdf
Nevada	Nevada - Las Vegas - Clark County School District - Regulation 3312 Purchasing Authorization.pdf	https://ccsd.net:443/district/policies-regulations/pdf/3312_R.pdf
Nevada	Nevada - State Purchasing Division - All Agency Memo 2019-05 State Procurement Policy for Grant Funds.pdf	https://purchasing.nv.gov/uploadedFiles/purchasingnvgov/content/state_agencies/2018/2019-05_All_Agency_Memo_State_Procurement_Policy_Grant_Funds.pdf
Nevada	Nevada - State Purchasing Division - Solicitation Flow Chart.pdf	https://www.purchasing.nv.gov/siteassets/content/toolbox/Solicitation-flow-chart.pdf
New Hampshire	New Hampshire - Department of Administrative Services - Manual of Procedures 150 contracts and Governor and Council approvals - 2026.pdf	https://www.das.nh.gov/mop/Documents/MOP/2026-03-04_MOP_150.pdf
New Hampshire	New Hampshire - Department of Education - Procurement fact sheet for federal education fund recipients - 2020.pdf	https://www.education.nh.gov/sites/g/files/ehbemt326/files/inline-documents/sonh/procurement-fact-sheet-0220_0.pdf
New Hampshire	New Hampshire - Town of Goffstown - Purchasing policy amended January 2022.pdf	https://goffstownnh.gov/DocumentCenter/View/1453/PurchasingPolicyAmended01242022
New Hampshire	New Hampshire - Town of Londonderry - Purchasing policy.pdf	https://londonderrynh.gov/DocumentCenter/View/2450/TC-910-Purchasing-Policy-PDF
New Jersey	New Jersey - Division of Local Government Services - Contracting threshold tables July 2025.pdf	https://www.nj.gov/dca/dlgs/programs/lpcl_docs/Contracting%20Threshold%20Tables.pdf
New Jersey	New Jersey - Division of Local Government Services - Local Finance Notice 2012-10 national cooperative contracts.pdf	https://www.nj.gov/dca/dlgs/lfns/2012/2012-10.pdf
New Jersey	New Jersey - Division of Local Government Services - Local Finance Notice 2025-08 bid threshold adjustments.pdf	https://www.nj.gov/dca/dlgs/lfns/2025/2025-08.pdf
New Jersey	New Jersey - Division of Local Government Services - Local and school cooperative purchasing programs description.pdf	https://www.nj.gov/dca/dlgs/programs/lpcl_docs/Cooperative_Purchasing/purch_progs.pdf
New Jersey	New Jersey - Division of Local Government Services - Rules on use of GSA federal supply schedules NJAC 5-34-4.pdf	https://www.nj.gov/dca/dlgs/programs/lpcl_docs/Model_Forms/njac%20534c%20(update).pdf
New Jersey	New Jersey - Division of Purchase and Property - Circular 26-09-DPP waivers of advertising - 2026.pdf	https://nj.gov/infobank/circular/cir26-09-DPP.pdf
New Jersey	New Jersey - Division of Purchase and Property - State purchasing rules NJAC 17-12.pdf	https://nj.gov/treasury/purchase/pdf/NJAC1712.pdf
New Jersey	New Jersey - Local Public Contracts Law 40A-11 - Local Public Contracts Law and rules reference guide v2.1.pdf	https://www.nj.gov/labor/wageandhour/assets/PDFs/LPCL-NJAC%20Reference%20Guide%20V2.1.pdf
New Jersey	New Jersey - NJAC 5-34-7 - Cooperative purchasing systems rules.pdf	https://www.nj.gov/dca/dlgs/resources/rules_docs/5_34/534_7.pdf
New Mexico	New Mexico - Albuquerque - Albuquerque Bernalillo County Water Utility Authority - Purchasing Rules - 2018.pdf	https://www.abcwua.org/wp-content/uploads/Builders_Info/Water_Authority_Purchasing_Rules_Eff070118.pdf
New Mexico	New Mexico - Albuquerque - City of Albuquerque - Procurement Manual - 2025.pdf	https://www.cabq.gov/dfa/documents/city-of-albuquerque-procurement-manual_final-oct2025.pdf
New Mexico	New Mexico - Department of Finance and Administration - Joint Powers Agreement Policy and Procedure - 2026.pdf	https://www.nmdfa.state.nm.us/wp-content/uploads/2026/07/Joint-Powers-Agreement-Policy-and-Procedure-Aug.-2026.pdf
New Mexico	New Mexico - General Services Department - Best Value Procurement Guide Part 1 - 2016.pdf	https://www.generalservices.state.nm.us/wp-content/uploads/2021/02/Best-Value-Procurement-Guide-Part-1-January-2016.pdf
New Mexico	New Mexico - General Services Department - Best Value Procurement Guide Part 2 - 2016.pdf	https://www.generalservices.state.nm.us/wp-content/uploads/2021/02/Best-Value-Procurement-Guide-Part-2-January-2016.pdf
New Mexico	New Mexico - General Services Department - Procurement Code Regulations 1.4.1 NMAC.pdf	https://www.generalservices.state.nm.us/wp-content/uploads/Procurement-Code-Regulations-Chapter-4-Part-1.pdf
New Mexico	New Mexico - General Services Department - Purchase of Professional Services Regulations 1.4.10 NMAC.pdf	https://www.generalservices.state.nm.us/wp-content/uploads/Purchase-of-Professional-Services-Chapter-4-Part-10.pdf
New Mexico	New Mexico - General Services Department - Request for Proposals Procurement Guide.pdf	https://www.generalservices.state.nm.us/wp-content/uploads/2021/02/rfpguide.pdf
New Mexico	New Mexico - Santa Fe - City of Santa Fe - Procurement Manual - 2020.pdf	https://santafenm.gov/2020_Procurement_Manual.pdf
New York	New York - New York City - Procurement Policy Board - NYC Procurement Policy Board Rules.pdf	https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRules.pdf
New York	New York - Office of General Services - New York State Procurement Guidelines - 2025.pdf	https://ogs.ny.gov/system/files/documents/2025/01/february-2025-nys-procurement-guidelines.pdf
New York	New York - State Comptroller - Piggybacking Law exception to competitive bidding.pdf	https://www.osc.ny.gov/files/local-government/publications/pdf/piggybacking-law.pdf
New York	New York - State Comptroller - Professional Service Procurement guide.pdf	https://www.osc.ny.gov/files/local-government/publications/pdf/professional-service-procurement.pdf
New York	New York - State Comptroller - Seeking Competition in Procurement local government guide.pdf	https://www.osc.ny.gov/files/local-government/publications/pdf/seeking-competition-in-procurement.pdf
New York	New York - State Comptroller - Shared Services in Local Government cooperation guide.pdf	https://www.osc.ny.gov/files/local-government/publications/pdf/shared-services-in-local-government.pdf
New York	New York - State Education Department - Piggybacking memorandum for school districts July 2026.pdf	https://www.nysed.gov/sites/default/files/piggybacking-memorandum-7-17-2026.pdf
North Carolina	North Carolina - NC Division of Purchase and Contract - North Carolina Procurement Manual - 2022.pdf	https://www.doa.nc.gov/pc-nc-procurement-manual-2022-pdf/open
North Carolina	North Carolina - NC General Statutes Chapter 143 Article 3 - State purchases and contracts law.pdf	https://ftp.ncleg.gov/EnactedLegislation/Statutes/PDF/ByArticle/Chapter_143/Article_3.pdf
North Carolina	North Carolina - NC General Statutes Chapter 143 Article 8 - Public contracts law for state and local government.pdf	https://library.ncleg.gov/EnactedLegislation/Statutes/PDF/ByArticle/Chapter_143/Article_8.pdf
North Carolina	North Carolina - NC General Statutes Chapter 160A Article 20 - Interlocal cooperation law.pdf	https://library.ncleg.gov/EnactedLegislation/Statutes/PDF/ByArticle/Chapter_160A/Article_20.pdf
North Dakota	North Dakota - Chapter 11-11 - Board of county commissioners including county bidding.pdf	https://ndlegis.gov/cencode/t11c11.pdf
North Dakota	North Dakota - Chapter 15.1-09 - School boards including school bidding.pdf	https://ndlegis.gov/cencode/t15-1c09.pdf
North Dakota	North Dakota - Chapter 48-01.2 - Public improvement bids and contracts.pdf	https://ndlegis.gov/cencode/t48c01-2.pdf
North Dakota	North Dakota - Chapter 54-40 - Joint exercise of governmental powers.pdf	https://ndlegis.gov/cencode/t54c40.pdf
North Dakota	North Dakota - Chapter 54-40.3 - Joint powers agreements.pdf	https://ndlegis.gov/cencode/t54c40-3.pdf
North Dakota	North Dakota - Chapter 54-44.4 - State purchasing practices.pdf	https://ndlegis.gov/cencode/t54c44-4.pdf
North Dakota	North Dakota - Department of Public Instruction - School meals procurement handbook - 2025.pdf	https://www.nd.gov/dpi/sites/www/files/documents/ChildNutrition/SNP/NDDPIProcurementManual2025.pdf
North Dakota	North Dakota - Office of Management and Budget - State procurement manual - 2026.pdf	https://www.omb.nd.gov/sites/www/files/documents/doing-business-with-the-state/procurement/omb-state-procurement-manual.pdf
Ohio	Ohio - Auditor of State - Bulletin 2025-009 school bidding change and dollar limit.pdf	https://ohioauditor.gov/publications/bulletins/2025/2025-009.pdf
Ohio	Ohio - Department of Administrative Services - State procurement handbook - 2026.pdf	https://procure.ohio.gov/wps/wcm/connect/gov/a70395d9-6286-445b-a497-fb1e4b977d63/State+of+Ohio+Procurement+Manual_CY+23_v1_0.pdf?MOD=AJPERES
Ohio	Ohio - Section 125.04 - State cooperative purchasing for local governments - 2021.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/1/125/125.04/9-30-2021/125.04-9-30-2021.pdf
Ohio	Ohio - Section 125.05 - State competitive selection law - 2023.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/1/125/125.05/10-3-2023/125.05-10-3-2023.pdf
Ohio	Ohio - Section 307.86 - County competitive bidding law - 2025.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/3/307/307.86/9-30-2025/307.86-9-30-2025.pdf
Ohio	Ohio - Section 3313.46 - School district bidding law - 2025.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/33/3313/3313.46/9-30-2025/3313.46-9-30-2025.pdf
Ohio	Ohio - Section 9.17 - Local competitive bidding dollar limit - 2023.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/0/9/9.17/10-3-2023/9.17-10-3-2023.pdf
Ohio	Ohio - Section 9.48 - Joint purchasing programs law - 2008.pdf	https://codes.ohio.gov/assets/laws/revised-code/authenticated/0/9/9.48/9-12-2008/9.48-9-12-2008.pdf
Oklahoma	Oklahoma - Office of Management and Enterprise Services - Central purchasing administrative rules - 2024.pdf	https://oklahoma.gov/content/dam/ok/en/omes/documents/CentralPurchasingAdminRules.pdf
Oklahoma	Oklahoma - Office of Management and Enterprise Services - Oklahoma purchasing manual.pdf	https://oklahoma.gov/content/dam/ok/en/omes/documents/oklahoma-purchasing-manual-UA.pdf
Oklahoma	Oklahoma - Office of Management and Enterprise Services - Purchasing reference guide.pdf	https://oklahoma.gov/content/dam/ok/en/omes/documents/Purchasing-Reference-Guide-ditamap.pdf
Oklahoma	Oklahoma - Oklahoma City - City of Oklahoma City - Purchasing policies and procedures manual - 2023.pdf	https://www.okc.gov/files/assets/city/v/1/hr/documents/policies/purchasing-policies-and-procedures-manual-february-2023_revised_61623_mb231-2.pdf
Oklahoma	Oklahoma - Oklahoma City - Oklahoma County - Purchasing regulations and bidding guidelines.pdf	https://www.oklahomacounty.org/Portals/0/Bidding%20Guidelines_OklahomaCounty-Purchasing_1.pdf
Oklahoma	Oklahoma - Title 19 - County law including county purchasing procedures.pdf	https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os19.pdf
Oklahoma	Oklahoma - Title 61 - Public buildings and works including Public Competitive Bidding Act.pdf	https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os61.pdf
Oklahoma	Oklahoma - Title 74 - State government law including Central Purchasing Act and Interlocal Cooperation Act.pdf	https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os74.pdf
Oregon	Oregon - Department of Administrative Services - Cooperative Purchasing presentation, Oregon Forward 2023.pdf	https://www.oregon.gov:443/das/Procurement/Documents/OrFwd_2023_CooperativePurchasing.pdf
Oregon	Oregon - Department of Administrative Services - Oregon Small Business Enterprise rule changes to OAR 125-246 and 125-247 - 2026.pdf	https://www.oregon.gov/das/Docs/125-246%20and%20247-Oregon%20Small%20Business%20Enterprise-Effec%20July%201%2c%202026.pdf
Oregon	Oregon - Department of Administrative Services - Public Contracting Rules OAR 125-055 through 125-249 - 2024.pdf	https://www.oregon.gov/das/Financial/Documents/125-055_thru_249_Public-Contracting-Perm-Rules-Effect-010124.pdf
Oregon	Oregon - ORS Chapter 190 - Cooperation of Governmental Units, 2023 edition PDF.pdf	https://www.oregonlegislature.gov/bills_laws/Archive/2023ors190.pdf
Oregon	Oregon - ORS Chapter 279A - Public Contracting General Provisions, includes cooperative procurement, 2023 edition PDF.pdf	https://www.oregonlegislature.gov/bills_laws/Archive/2023ors279a.pdf
Oregon	Oregon - Portland - City of Portland - Procurement Methods Used in City Contracting, thresholds.pdf	https://www.portland.gov/procurement/inclusivecontracting/documents/procurement-methods-used-city-contracting/download
Oregon	Oregon - Portland - Multnomah County - PUR-1 Personal Services Contract Procedures - 2025.pdf	https://multco.us/file/pur-1_effective_1-01-25/download
Oregon	Oregon - Portland - Multnomah County - Public Contract Review Board Rules - 2026.pdf	https://multco.us/file/resolution_adopting_revised_multnomah_county_public_contract_review_board_rules_effective_may_21,_2026/download
Pennsylvania	Pennsylvania - Department of Community and Economic Development - Purchasing Handbook for local governments - 2019.pdf	https://dced.pa.gov/download/purchasing-handbook/?ind=1673465395601&filename=1673465395wpdm_PurchasingHandbook_2019.pdf&wpdmdl=57762&refresh=6b1aa83c1e5241796909116
Pennsylvania	Pennsylvania - Department of General Services - Procurement Handbook Part I Ch 28 cooperative purchasing.pdf	https://www.pa.gov/content/dam/copapwp-pagov/en/dgs/documents/documents/procurement-forms/handbook/pt1/pt%20i%20ch%2028%20cooperative%20purchasing%20including%20purchasing%20from%20gsa%20schedule%20contract.pdf
Pennsylvania	Pennsylvania - Department of General Services - Procurement Handbook Part I Ch 6 methods of awarding contracts.pdf	https://www.pa.gov/content/dam/copapwp-pagov/en/dgs/documents/documents/procurement-forms/handbook/pt1/part%20i%20ch%2006%20methods%20of%20awarding%20contracts.pdf
Pennsylvania	Pennsylvania - Department of General Services - Procurement Handbook Part I Ch 7 thresholds and delegations.pdf	https://www.pa.gov/content/dam/copapwp-pagov/en/dgs/documents/documents/procurement-forms/handbook/pt1/pt%20i%20ch%2007%20thresholds%20and%20delegations.pdf
Pennsylvania	Pennsylvania - Department of General Services - Procurement Handbook updates Manual 215.2 amended - 2025.pdf	https://www.pa.gov/content/dam/copapwp-pagov/en/dgs/documents/documents/procurement-forms/handbook/manual%20215.2%20amended%20procurement%20handbook%20updates.pdf
Pennsylvania	Pennsylvania - Philadelphia - City of Philadelphia - Rules of the Contracting Road - 2019.pdf	https://phila.gov/media/20190806095834/Rules-of-the-Road-Handout_2019.pdf
Pennsylvania	Pennsylvania - Philadelphia - Philadelphia Procurement Department - Best Value Guidelines.pdf	https://www.phila.gov/media/20170628154308/Best-Value-Guidelines-FINAL.pdf
Pennsylvania	Pennsylvania - Pittsburgh - Allegheny County - Purchasing manual - 2000.pdf	https://www.alleghenycounty.us/files/assets/county/v/1/projects-and-initiatives/bids-and-solicitations/documents/purchasing-manual.pdf
Pennsylvania	Pennsylvania - Pittsburgh - Allegheny County - Suppliers guide to purchasing.pdf	https://www.alleghenycounty.us/files/assets/county/v/2/projects-and-initiatives/bids-and-solicitations/documents/suppliers-guide.pdf
Pennsylvania	Pennsylvania - Title 53 Municipalities Generally - Municipalities title including Ch 23 intergovernmental cooperation.pdf	https://www.legis.state.pa.us/WU01/LI/LI/CT/PDF/53/53.PDF
Pennsylvania	Pennsylvania - Title 62 Commonwealth Procurement Code - Commonwealth Procurement Code full title.pdf	https://www.pa.gov/content/dam/copapwp-pagov/en/dgs/documents/costars/documents/title62.pdf
Puerto Rico	Puerto Rico - General Services Administration - Law 73-2019 in English.pdf	https://docs.pr.gov/files/OGP/website_Federales/Local_Guidance/Law-of-the-PR-General-Services-Administration.pdf
Puerto Rico	Puerto Rico - Ley 107-2020 Codigo Municipal - Municipal Code including municipal bidding and joint agreements - 2026.pdf	https://bvirtualogp.pr.gov/ogp/Bvirtual/leyesreferencia/PDF/107-2020.pdf
Puerto Rico	Puerto Rico - Ley 73-2019 - General Services Administration central purchasing law - 2026.pdf	https://bvirtualogp.pr.gov/ogp/Bvirtual/LeyesOrganicas/pdf/73-2019.pdf
Puerto Rico	Puerto Rico - Reglamento 8873 - Municipal administration regulation - 2016.pdf	https://docs.pr.gov/files/OGP/Website_OGP/Documentos-Gerencia-Municipal/Reglamento-para-la%20Administracion-Municipal-de-2016-OCAM.pdf
Puerto Rico	Puerto Rico - Reglamento 9734 - Uniform purchasing and bidding regulation - 2026.pdf	https://docs.pr.gov/files/OIG/Normativas/Reglamentos/Reglamento%20Num%209734%20Reglamento%20Uniforme%20de%20Compras,%20Licitaciones%20y%20Contrataciones%20de%20Bienes,%20Obras%20y%20Servicios%20No%20Profesionales.pdf
Rhode Island	Rhode Island - 220-RICR-30-00-1 - State purchasing regulation part 1 general provisions - 2022.pdf	https://risos-apa-production-public.s3.amazonaws.com/DOA/REG_12320_20211220104148.pdf
Rhode Island	Rhode Island - 220-RICR-30-00-5 - State purchasing regulation part 5 competitive bid review and source selection - 2024.pdf	https://risos-apa-production-public.s3.amazonaws.com/DOA/REG_13094_20240126162312205.pdf
Rhode Island	Rhode Island - 220-RICR-30-00-9 - State purchasing regulation part 9 exceptions to competitive bidding - 2024.pdf	https://risos-apa-production-public.s3.amazonaws.com/DOA/REG_13095_20240126162203690.pdf
Rhode Island	Rhode Island - Division of Purchases - Agency delegated procurement authority reference guide.pdf	https://ridop.ri.gov/media/1266/download
Rhode Island	Rhode Island - Division of Purchases - Quick start guide to procurement.pdf	https://ridop.ri.gov/media/236/download?language=en
Rhode Island	Rhode Island - Division of Purchases - Selecting the appropriate procurement type.pdf	https://ridop.ri.gov/media/121/download?language=en
South Carolina	South Carolina - Charleston - Charleston County - Charleston County procurement ordinance - 2022.pdf	https://charlestoncounty.org/departments/procurement/files/ProcurementOrdinance.pdf?v2
South Carolina	South Carolina - Greenville - Greenville County - Greenville County procurement ordinance - 2019.pdf	https://greenvillecountysc.gov/Procurement/pdf/ProcurementOrdinance.pdf
South Carolina	South Carolina - SC Code of Regulations Chapter 19 - Procurement regulations 19-445 within Chapter 19 regulations.pdf	http://www.scstatehouse.gov/coderegs/Chapter%2019.pdf
South Carolina	South Carolina - SC Division of Procurement Services - Model School District Procurement Code 2021 compared to state code and regulations.pdf	https://www.procurement.sc.gov/files/Redline%202021%20MSDC%20compared%20to%20Procurement%20Code%20and%20Regs.pdf
South Carolina	South Carolina - SC Division of Procurement Services - Table of legal exemptions from the procurement code - 2025.pdf	https://procurement.sc.gov/files/20250912_Legal_Exemption_Table_FINAL_.pdf
South Dakota	South Dakota - Department of Legislative Audit - Local government guide for acquisitions disposals and exchanges - 2024.pdf	https://legislativeaudit.sd.gov/resources/Bid%20Booklet%202024.pdf
South Dakota	South Dakota - Office of Procurement Management - Vendor manual for doing business with the state.pdf	https://www.sd.gov/sys_attachment.do?sys_id=e0445b091bd1f210df4edb1de54bcb47&sysparm_viewer_table=kb_knowledge&sysparm_viewer_id=484497091bd1f210df4edb1de54bcbb7
Tennessee	Tennessee - Memphis - City of Memphis - Purchasing process and procedures manual.pdf	https://memphistn.gov/download/134/business/3640/purchasing-process-and-procedures-manual
Tennessee	Tennessee - Nashville - Metro Nashville and Davidson County - Procurement Regulations.pdf	https://filetransfer.nashville.gov/portals/0/sitecontent/Finance/Purchasing/Procurement%20Standard/Procurement-Regulations.pdf
Tennessee	Tennessee - Tennessee Central Procurement Office - Central Procurement Office rules chapter 0690-03-01 - 2014.pdf	https://www.Tennessee.gov/content/dam/tn/generalservices/documents/cpo/library/0690-03-01.201401201.pdf
Tennessee	Tennessee - Tennessee Central Procurement Office - Procurement Procedures Manual - 2026.pdf	https://www.tn.gov/content/dam/tn/generalservices/documents/cpo/library/2026/Procurement_Procedures_Manual_ADA.pdf
Tennessee	Tennessee - University of Tennessee County Technical Assistance Service - Legal authority for cooperative purchasing.pdf	https://ctas.tennessee.edu/node/936/printable/pdf
Tennessee	Tennessee - University of Tennessee County Technical Assistance Service - Legal framework for county purchasing.pdf	https://ctas.tennessee.edu/node/189/printable/pdf
Tennessee	Tennessee - University of Tennessee Municipal Technical Advisory Service - MTAS city purchasing guide - 2026.pdf	https://www.mtas.tennessee.edu/system/files/mrln/mknowledge/main/MTAS%20Purchasing%20Guide%202026.pdf
Utah	Utah - Salt Lake City - Salt Lake County - Policy 7010 Procurement and bidding.pdf	https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7010.pdf
Utah	Utah - Salt Lake City - Salt Lake County - Policy 7020 State Contracts and Cooperative Agreements.pdf	https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7020.pdf
Utah	Utah - Salt Lake City - Salt Lake County - Policy 7021 Small Cost Purchasing Procedures.pdf	https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7021.pdf
Utah	Utah - Salt Lake City - Salt Lake County - Policy 7030 Requests for Proposals.pdf	https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7030.pdf
Utah	Utah - Salt Lake City - Salt Lake County - Procurement 101 training slides - 2025.pdf	https://prod.saltlakecounty.gov/globalassets/1-site-files/contracts---new/county-employees/training-resources/procurement-101-2025-01-27-slides.pdf
Utah	Utah - Utah Code Title 11 Chapter 13 - Interlocal Cooperation Act.pdf	https://le.utah.gov/xcode/Title11/Chapter13/C11-13_1800010118000101.pdf
Utah	Utah - Utah Code Title 63G Chapter 6a - Utah Procurement Code, covers state and local government.pdf	https://le.utah.gov/xcode/Title63g/Chapter6a/C63G-6a_1800010118000101.pdf
Utah	Utah - Utah State Board of Education - Rule R277-122 Purchasing, incorporated document.pdf	https://www.schools.utah.gov/adminrules/administrativerules/_administrative_rules_/_documents_incorporated/R277122Purchasing.pdf
Vermont	Vermont - Agency of Administration - Bulletin 3.5 procurement and contracting manual - 2024.pdf	https://aoa.vermont.gov/sites/aoa/files/documents/03-22-24_Revised_2023-12-07_Bulletin_3.5_Vermont_Edit_Manual.pdf
Vermont	Vermont - Agency of Commerce and Community Development - Community development grants procurement chapter for municipalities.pdf	https://outside.vermont.gov/agency/ACCD/ACCD_Web_Docs/CD/VCDP/GMG/CD-VCDP-GMG-Procurement-Chapter.pdf
Vermont	Vermont - Buildings and General Services - Buyers Resource Guide program administrators guide - 2026.pdf	https://bgs.vermont.gov/sites/bgs/files/documents/Buyers%20Resource%20Guide%20-%20020926.pdf
Virginia	Virginia - Virginia Department of General Services - Agency Procurement and Surplus Property Manual - 2026.pdf	https://dgs.virginia.gov/globalassets/business-units/dps/documents/apspm/APSPM_2026_PIM46_Final_9.24.26.pdf
Virginia	Virginia - Virginia Department of General Services - Memo on changes to the Public Procurement Act July 1 2026.pdf	https://dgs.virginia.gov/globalassets/business-units/dps/documents/vppa/VPPA%20Memo_2026_FINAL_signed_10.30.26.pdf
Virginia	Virginia - Virginia Department of General Services - Vendors Manual - 2026.pdf	https://dgs.virginia.gov/globalassets/business-units/dps/documents/vppa/VM_2026_Final.pdf
Virginia	Virginia - Virginia Department of General Services - Virginia Public Procurement Act July 1 2026.pdf	https://dgs.virginia.gov/globalassets/business-units/dps/documents/vppa/VPPA_2026_unofficial_FINAL.pdf
Virginia	Virginia - Washington DC area - Fairfax County - Fairfax County Purchasing Resolution - 2026.pdf	https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf
Washington	Washington - Department of Enterprise Services - Direct Buy Policy DES-125-03 - 2025.pdf	https://des.wa.gov/sites/default/files/policy-documents/POL-DES-125-03DirectBuy_0.pdf
Washington	Washington - Department of Enterprise Services - Direct Buy Procedure DES-125-03 - 2025.pdf	https://des.wa.gov/sites/default/files/policy-documents/PRO-DES-125-03DirectBuy.pdf
Washington	Washington - Department of Enterprise Services - Purchasing Methods Decision Tree - 2026.pdf	https://des.wa.gov/sites/default/files/2026-06/purchasing-methods-decision-tree.pdf
Washington	Washington - RCW Chapter 39.04 - Public Works bidding, cities counties and districts.pdf	https://app.leg.wa.gov/rcw/default.aspx?cite=39.04&full=true&pdf=true
Washington	Washington - RCW Chapter 39.26 - Procurement of Goods and Services, state agencies.pdf	https://lawfilesext.leg.wa.gov/Law/RCWPDF/RCW%20%2039%20%20TITLE/RCW%20%2039%20.%2026%20%20CHAPTER/RCW%20%2039%20.%2026%20%20COMBINEDCHAPTER.pdf
Washington	Washington - RCW Chapter 39.34 - Interlocal Cooperation Act.pdf	https://app.leg.wa.gov/RCW/default.aspx?cite=39.34&full=true&pdf=true
Washington	Washington - RCW Title 39 - Public Contracts and Indebtedness, full title.pdf	https://lawfilesext.leg.wa.gov/Law/RCWPDF/RCW%20%2039%20%20TITLE/RCW%20%2039%20%20%20TITLE/RCW%20%2039%20%20%20COMBINEDTITLE.pdf
Washington	Washington - Seattle - City of Seattle - Bid Thresholds Table.pdf	https://www.seattle.gov/documents/Departments/FAS/PurchasingAndContracting/Purchasing/fascpcsbidsthresholdstable.pdf
Washington	Washington - Seattle - City of Seattle - Consultant Contract Guidelines.pdf	https://www.seattle.gov/documents/Departments/FAS/PurchasingAndContracting/Consulting/fas-cpcs-consultant-contract-guidelines.pdf
Washington	Washington - Seattle - City of Seattle - Doing Business with the City of Seattle.pdf	https://www.seattle.gov/documents/Departments/FAS/PurchasingAndContracting/doing-business-with-the-city-of-seattle.pdf
Washington	Washington - State Auditor - Bid Law Guide for local governments - 2023.pdf	https://sao.wa.gov/sites/default/files/2023-05/Bid_Law_Guide.pdf
Washington	Washington - State Auditor - Buying and Bidding guide for local governments - 2026.pdf	https://sao.wa.gov/sites/default/files/2026-03/FINAL_Buying%20and%20Bidding-2024_1.13.pdf
Washington	Washington - Superintendent of Public Instruction - School Procurement Reference Sheet with thresholds - 2026.pdf	https://ospi.k12.wa.us/sites/default/files/2026-01/procurementreferencesheet_2026.pdf
West Virginia	West Virginia - West Virginia Code 5A-3 - Purchasing Division state purchasing law.pdf	https://code.wvlegislature.gov/pdf/5A-3/
West Virginia	West Virginia - West Virginia Code 7-1-11 - County commission competitive bidding law.pdf	https://code.wvlegislature.gov/pdf/7-1-11/
West Virginia	West Virginia - West Virginia Code 8-12-10 - Municipal purchasing and contracts law.pdf	https://code.wvlegislature.gov/pdf/8-12-10/
West Virginia	West Virginia - West Virginia Code 8-23 - Intergovernmental agreements and contracts law.pdf	https://code.wvlegislature.gov/pdf/8-23/
West Virginia	West Virginia - West Virginia Department of Education - Policy 8200 school purchasing manual - 2012.pdf	https://wvde.us/media/5689/policy8200withcover-accpdf
West Virginia	West Virginia - West Virginia Purchasing Division - State Agency Procedures Handbook - 2026.pdf	http://www.state.wv.us/admin/purchase/Handbook/2026/handbook.pdf
Wisconsin	Wisconsin - Administrative Code Adm 10 - Contractual services procurement rules.pdf	https://docs.legis.wisconsin.gov/code/admin_code/adm/10.pdf
Wisconsin	Wisconsin - Administrative Code Adm 5 - Procurement authority and delegation rules.pdf	https://docs.legis.wisconsin.gov/code/admin_code/adm/5.pdf
Wisconsin	Wisconsin - Chapter 16 - Department of Administration statute including state purchasing.pdf	https://docs.legis.wisconsin.gov/statutes/statutes/16.pdf
Wisconsin	Wisconsin - Chapter 62 - Cities law including public works bidding 62.15.pdf	https://docs.legis.wisconsin.gov/statutes/statutes/62.pdf
Wisconsin	Wisconsin - Chapter 66 - General municipal law including intergovernmental cooperation 66.0301 and public works bids 66.0901.pdf	https://docs.legis.wisconsin.gov/statutes/statutes/66.pdf
Wisconsin	Wisconsin - Department of Administration - State procurement desk guide.pdf	https://doa.wi.gov/Documents/DEO/ProcurementDeskGuide.pdf
Wisconsin	Wisconsin - Department of Administration - State procurement manual - 2020.pdf	https://doa.wi.gov/ProcurementManual/Documents/ProcurementManual.pdf
Wyoming	Wyoming - Administration and Information - Procurement and Contracting White Paper - 2019.pdf	https://wyoleg.gov/InterimCommittee/2019/02-201907092-01_Whitepaper-ProcurementContracting_Final_20190708v.2.pdf
Wyoming	Wyoming - Cheyenne - City of Cheyenne - Purchasing Policy.pdf	https://www.cheyennecity.org/files/sharedassets/public/v/1/departments/city-treasurer/purchasing/city-of-cheyenne-purchasing-policy.pdf
Wyoming	Wyoming - Legislative Service Office - School Facilities Procurement Requirements - 2025.pdf	https://wyoleg.gov/InterimCommittee/2025/SSF-2025082009-01_SchoolFacilitiesProcurementRequirements.pdf
Wyoming	Wyoming - Wyoming Statutes Title 15 - Cities and Towns, includes bidding 15-1-113.pdf	https://www.wyoleg.gov/statutes/compress/title15.pdf
Wyoming	Wyoming - Wyoming Statutes Title 16 - City County State and Local Powers, includes joint powers act and public works bidding.pdf	https://wyoleg.gov/statutes/compress/title16.pdf
Wyoming	Wyoming - Wyoming Statutes Title 18 - Counties.pdf	https://wyoleg.gov/statutes/compress/title18.pdf
Wyoming	Wyoming - Wyoming Statutes Title 21 - Education, includes school district contracts.pdf	https://wyoleg.gov/statutes/compress/title21.pdf
Wyoming	Wyoming - Wyoming Statutes Title 9 - Administration of the Government, includes state purchasing 9-2-3204.pdf	https://wyoleg.gov/statutes/compress/title09.pdf
END_OF_LIST
echo
echo "Done. Saved $ok, already had $had, could not save $bad."
echo "The files are in: $OUT"
echo "The list of what failed is in results.csv there."
